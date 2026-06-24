package com.example.collaboration.github;

import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.github.dto.GithubBranchResponse;
import com.example.collaboration.github.dto.GithubFileContentResponse;
import com.example.collaboration.github.dto.GithubFileNodeResponse;
import com.example.collaboration.github.dto.GithubRepositoryConnectionRequest;
import com.example.collaboration.github.dto.GithubRepositoryConnectionResponse;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.ProjectAccessService;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriBuilder;

@Service
public class GithubRepositoryService {

    private static final int MAX_TREE_DEPTH = 6;
    private static final int MAX_TREE_ITEMS = 300;
    private static final int MAX_FILE_SIZE_BYTES = 1_000_000;
    private static final Set<String> READABLE_EXTENSIONS = Set.of(
            ".c",
            ".cc",
            ".cpp",
            ".cs",
            ".go",
            ".js",
            ".jsx",
            ".md",
            ".php",
            ".py",
            ".rb",
            ".rs",
            ".sh",
            ".kt",
            ".kts",
            ".swift",
            ".ts",
            ".tsx",
            ".css",
            ".html",
            ".json",
            ".gradle",
            ".java",
            ".properties",
            ".yml",
            ".yaml",
            ".xml",
            ".sql",
            ".txt"
    );

    private final GithubRepositoryConnectionRepository connectionRepository;
    private final ProjectAccessService projectAccessService;
    private final RestClient githubClient;

    public GithubRepositoryService(
            GithubRepositoryConnectionRepository connectionRepository,
            ProjectAccessService projectAccessService
    ) {
        this.connectionRepository = connectionRepository;
        this.projectAccessService = projectAccessService;
        this.githubClient = RestClient.builder().baseUrl("https://api.github.com").build();
    }

    @Transactional(readOnly = true)
    public Optional<GithubRepositoryConnectionResponse> findConnection(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return connectionRepository.findByProjectId(projectId).map(GithubRepositoryConnectionResponse::from);
    }

    @Transactional
    public GithubRepositoryConnectionResponse saveConnection(
            Long userId,
            Long projectId,
            GithubRepositoryConnectionRequest request
    ) {
        Project project = projectAccessService.requireOwnerProject(userId, projectId);
        RepositoryCoordinates coordinates = parseRepositoryUrl(request.repositoryUrl());
        String normalizedToken = normalizeToken(request.personalAccessToken());
        Optional<GithubRepositoryConnection> existingConnection = connectionRepository.findByProjectId(projectId);
        boolean sameRepository = existingConnection
                .map(connection -> connection.getRepositoryOwner().equalsIgnoreCase(coordinates.owner())
                        && connection.getRepositoryName().equalsIgnoreCase(coordinates.name()))
                .orElse(false);
        String tokenForGithub = normalizedToken != null
                ? normalizedToken
                : sameRepository
                        ? existingConnection.map(GithubRepositoryConnection::getPersonalAccessToken).orElse(null)
                        : null;
        GithubRepositoryApiResponse repository = fetchRepositoryWithFallbackToken(
                coordinates.owner(),
                coordinates.name(),
                tokenForGithub
        );
        String defaultBranch = normalizeBranch(repository.default_branch());
        String selectedBranch = normalizeBranch(request.selectedBranch());
        String effectiveSelectedBranch = StringUtils.hasText(selectedBranch) ? selectedBranch : defaultBranch;

        GithubRepositoryConnection connection = existingConnection
                .orElseGet(() -> new GithubRepositoryConnection(
                        project,
                        coordinates.url(),
                        coordinates.owner(),
                coordinates.name(),
                defaultBranch,
                effectiveSelectedBranch,
                tokenForGithub
        ));

        connection.update(
                coordinates.url(),
                coordinates.owner(),
                coordinates.name(),
                defaultBranch,
                effectiveSelectedBranch,
                normalizedToken == null ? "" : normalizedToken,
                normalizedToken != null || !sameRepository
        );

        return GithubRepositoryConnectionResponse.from(connectionRepository.save(connection));
    }

    @Transactional(readOnly = true)
    public List<GithubBranchResponse> findBranches(Long userId, Long projectId) {
        GithubRepositoryConnection connection = requireReadableConnection(userId, projectId);
        return fetchBranches(connection).stream()
                .map(branch -> new GithubBranchResponse(branch.name(), false))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GithubFileNodeResponse> findTree(Long userId, Long projectId, String branch) {
        GithubRepositoryConnection connection = requireReadableConnection(userId, projectId);
        String effectiveBranch = effectiveBranch(connection, branch);
        return fetchTree(connection, effectiveBranch);
    }

    @Transactional(readOnly = true)
    public GithubFileContentResponse findFile(Long userId, Long projectId, String path, String branch) {
        GithubRepositoryConnection connection = requireReadableConnection(userId, projectId);
        String normalizedPath = normalizePath(path);
        if (!isReadableFile(normalizedPath)) {
            throw new BadRequestException("지원하지 않는 파일 형식입니다.");
        }

        String effectiveBranch = effectiveBranch(connection, branch);
        GithubContentItem item = fetchContent(connection, normalizedPath, effectiveBranch);

        if (!"file".equals(item.type())) {
            throw new BadRequestException("파일만 조회할 수 있습니다.");
        }

        if (item.size() != null && item.size() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("1MB 이하 파일만 미리볼 수 있습니다.");
        }

        String content = decodeContent(item.content(), item.encoding());
        return new GithubFileContentResponse(
                item.name(),
                item.path(),
                extensionOf(item.path()),
                content,
                item.html_url(),
                effectiveBranch
        );
    }

    private GithubRepositoryConnection requireReadableConnection(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return connectionRepository.findByProjectId(projectId)
                .orElseThrow(() -> new NotFoundException("연결된 GitHub 저장소가 없습니다."));
    }

    private List<GithubFileNodeResponse> listDirectory(
            GithubRepositoryConnection connection,
            String path,
            String branch,
            int depth,
            AtomicInteger itemCount
    ) {
        if (depth > MAX_TREE_DEPTH || itemCount.get() >= MAX_TREE_ITEMS) {
            return List.of();
        }

        GithubContentItem[] items = fetchDirectory(connection, path, branch);
        List<GithubFileNodeResponse> nodes = new ArrayList<>();

        Arrays.stream(items)
                .sorted(Comparator
                        .comparing((GithubContentItem item) -> !"dir".equals(item.type()))
                        .thenComparing(item -> item.name().toLowerCase(Locale.ROOT)))
                .forEach(item -> {
                    if (itemCount.get() >= MAX_TREE_ITEMS) {
                        return;
                    }

                    if ("dir".equals(item.type())) {
                        itemCount.incrementAndGet();
                        nodes.add(new GithubFileNodeResponse(
                                item.name(),
                                item.path(),
                                "dir",
                                null,
                                item.html_url(),
                                listDirectory(connection, item.path(), branch, depth + 1, itemCount)
                        ));
                        return;
                    }

                    if ("file".equals(item.type()) && isReadableFile(item.path())) {
                        itemCount.incrementAndGet();
                        nodes.add(new GithubFileNodeResponse(
                                item.name(),
                                item.path(),
                                "file",
                                item.size(),
                                item.html_url(),
                                List.of()
                        ));
                    }
                });

        return nodes;
    }

    private GithubRepositoryApiResponse fetchRepository(String owner, String repositoryName, String token) {
        return get("/repos/{owner}/{repo}", token, GithubRepositoryApiResponse.class, owner, repositoryName);
    }

    private GithubRepositoryApiResponse fetchRepositoryWithFallbackToken(String owner, String repositoryName, String token) {
        try {
            return fetchRepository(owner, repositoryName, null);
        } catch (RuntimeException publicAccessException) {
            if (!StringUtils.hasText(token)) {
                throw publicAccessException;
            }
            return fetchRepository(owner, repositoryName, token);
        }
    }

    private List<GithubBranchItem> fetchBranches(GithubRepositoryConnection connection) {
        try {
            return githubClient.get()
                    .uri("/repos/{owner}/{repo}/branches", connection.getRepositoryOwner(), connection.getRepositoryName())
                    .headers(headers -> applyGithubHeaders(headers, connection.getPersonalAccessToken()))
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {
                    });
        } catch (RestClientResponseException exception) {
            throw githubRequestException("GitHub 브랜치 목록을 불러오지 못했습니다.", exception);
        }
    }

    private List<GithubFileNodeResponse> fetchTree(GithubRepositoryConnection connection, String branch) {
        try {
            GithubTreeResponse response = githubClient.get()
                    .uri("/repos/{owner}/{repo}/git/trees/{treeSha}?recursive=1",
                            connection.getRepositoryOwner(),
                            connection.getRepositoryName(),
                            branch)
                    .headers(headers -> applyGithubHeaders(headers, connection.getPersonalAccessToken()))
                    .retrieve()
                    .body(GithubTreeResponse.class);

            if (response == null || response.tree() == null) {
                return List.of();
            }

            return buildTreeResponse(connection, branch, response.tree());
        } catch (RestClientResponseException exception) {
            throw githubRequestException("GitHub 파일 트리를 불러오지 못했습니다.", exception);
        }
    }

    private List<GithubFileNodeResponse> buildTreeResponse(
            GithubRepositoryConnection connection,
            String branch,
            List<GithubTreeItem> treeItems
    ) {
        MutableTreeNode root = new MutableTreeNode("", "", "dir", null, null);
        Map<String, MutableTreeNode> nodesByPath = new LinkedHashMap<>();
        nodesByPath.put("", root);
        AtomicInteger itemCount = new AtomicInteger();

        treeItems.stream()
                .filter(item -> StringUtils.hasText(item.path()))
                .sorted(Comparator.comparing(GithubTreeItem::path))
                .forEach(item -> {
                    if (itemCount.get() >= MAX_TREE_ITEMS) {
                        return;
                    }

                    String type = "tree".equals(item.type()) ? "dir" : "blob".equals(item.type()) ? "file" : item.type();
                    if ("file".equals(type) && !isReadableFile(item.path())) {
                        return;
                    }

                    String[] segments = item.path().split("/");
                    StringBuilder currentPath = new StringBuilder();
                    MutableTreeNode parent = root;

                    for (int index = 0; index < segments.length; index += 1) {
                        if (currentPath.length() > 0) {
                            currentPath.append("/");
                        }
                        currentPath.append(segments[index]);
                        String path = currentPath.toString();
                        boolean leaf = index == segments.length - 1;
                        String nodeType = leaf ? type : "dir";
                        MutableTreeNode node = nodesByPath.get(path);

                        if (node == null) {
                            if (itemCount.incrementAndGet() > MAX_TREE_ITEMS) {
                                return;
                            }
                            node = new MutableTreeNode(
                                    segments[index],
                                    path,
                                    nodeType,
                                    leaf ? item.size() : null,
                                    githubHtmlUrl(connection, branch, path, nodeType)
                            );
                            nodesByPath.put(path, node);
                            parent.children.put(path, node);
                        }

                        parent = node;
                    }
                });

        return root.children.values().stream()
                .map(this::toResponse)
                .toList();
    }

    private GithubFileNodeResponse toResponse(MutableTreeNode node) {
        return new GithubFileNodeResponse(
                node.name,
                node.path,
                node.type,
                node.size,
                node.htmlUrl,
                node.children.values().stream().map(this::toResponse).toList()
        );
    }

    private String githubHtmlUrl(
            GithubRepositoryConnection connection,
            String branch,
            String path,
            String type
    ) {
        String viewType = "dir".equals(type) ? "tree" : "blob";
        return "https://github.com/"
                + connection.getRepositoryOwner()
                + "/"
                + connection.getRepositoryName()
                + "/"
                + viewType
                + "/"
                + branch
                + "/"
                + path;
    }

    private GithubContentItem[] fetchDirectory(
            GithubRepositoryConnection connection,
            String path,
            String branch
    ) {
        try {
            return githubClient.get()
                    .uri(uriBuilder -> contentUri(uriBuilder, connection, path, branch))
                    .headers(headers -> applyGithubHeaders(headers, connection.getPersonalAccessToken()))
                    .retrieve()
                    .body(GithubContentItem[].class);
        } catch (RestClientResponseException exception) {
            throw githubRequestException("GitHub 파일 트리를 불러오지 못했습니다.", exception);
        }
    }

    private GithubContentItem fetchContent(
            GithubRepositoryConnection connection,
            String path,
            String branch
    ) {
        try {
            return githubClient.get()
                    .uri(uriBuilder -> contentUri(uriBuilder, connection, path, branch))
                    .headers(headers -> applyGithubHeaders(headers, connection.getPersonalAccessToken()))
                    .retrieve()
                    .body(GithubContentItem.class);
        } catch (RestClientResponseException exception) {
            throw githubRequestException("GitHub 파일을 불러오지 못했습니다.", exception);
        }
    }

    private <T> T get(String path, String token, Class<T> responseType, Object... uriVariables) {
        try {
            return githubClient.get()
                    .uri(path, uriVariables)
                    .headers(headers -> applyGithubHeaders(headers, token))
                    .retrieve()
                    .body(responseType);
        } catch (RestClientResponseException exception) {
            throw githubRequestException("GitHub 저장소에 접근하지 못했습니다.", exception);
        }
    }

    private RuntimeException githubRequestException(String fallbackMessage, RestClientResponseException exception) {
        int status = exception.getStatusCode().value();
        String responseBody = exception.getResponseBodyAsString().toLowerCase(Locale.ROOT);

        if (status == 401) {
            return new BadRequestException("GitHub 토큰이 유효하지 않습니다. Personal access token을 다시 확인해주세요.");
        }

        if (status == 403) {
            if (responseBody.contains("rate limit")) {
                return new BadRequestException("GitHub API 호출 한도를 초과했습니다. 잠시 후 다시 시도하거나 Personal access token을 입력해주세요.");
            }

            return new BadRequestException("GitHub 저장소 접근 권한이 부족합니다. private 저장소라면 Contents 읽기 권한이 있는 Personal access token이 필요합니다.");
        }

        if (status == 404) {
            return new NotFoundException("GitHub 저장소 또는 파일을 찾을 수 없습니다.");
        }

        return new BadRequestException(fallbackMessage);
    }

    private java.net.URI contentUri(
            UriBuilder uriBuilder,
            GithubRepositoryConnection connection,
            String path,
            String branch
    ) {
        UriBuilder builder = uriBuilder
                .path("/repos/{owner}/{repo}/contents")
                .queryParam("ref", branch);

        String normalizedPath = normalizePath(path);
        if (StringUtils.hasText(normalizedPath)) {
            builder.pathSegment(normalizedPath.split("/"));
        }

        return builder.build(connection.getRepositoryOwner(), connection.getRepositoryName());
    }

    private void applyGithubHeaders(HttpHeaders headers, String token) {
        headers.setAccept(List.of(MediaType.valueOf("application/vnd.github+json")));
        headers.set("X-GitHub-Api-Version", "2022-11-28");
        if (StringUtils.hasText(token)) {
            headers.setBearerAuth(token);
        }
    }

    private RepositoryCoordinates parseRepositoryUrl(String repositoryUrl) {
        String trimmed = repositoryUrl.trim();
        String normalized = trimmed;

        if (normalized.startsWith("git@github.com:")) {
            normalized = normalized.substring("git@github.com:".length());
        } else if (normalized.startsWith("https://github.com/")) {
            normalized = normalized.substring("https://github.com/".length());
        } else if (normalized.startsWith("http://github.com/")) {
            normalized = normalized.substring("http://github.com/".length());
        } else {
            throw new BadRequestException("GitHub 저장소 URL 형식이 올바르지 않습니다.");
        }

        normalized = normalized.replaceFirst("\\.git$", "");
        String[] parts = normalized.split("/");

        if (parts.length < 2 || !StringUtils.hasText(parts[0]) || !StringUtils.hasText(parts[1])) {
            throw new BadRequestException("GitHub 저장소 owner와 repository 이름을 확인해주세요.");
        }

        String owner = parts[0].trim();
        String name = parts[1].trim();
        return new RepositoryCoordinates(
                "https://github.com/" + owner + "/" + name,
                owner,
                name
        );
    }

    private String effectiveBranch(GithubRepositoryConnection connection, String branch) {
        String requestedBranch = normalizeBranch(branch);
        if (StringUtils.hasText(requestedBranch)) {
            return requestedBranch;
        }

        if (StringUtils.hasText(connection.getSelectedBranch())) {
            return connection.getSelectedBranch();
        }

        return connection.getDefaultBranch();
    }

    private String normalizeBranch(String branch) {
        if (!StringUtils.hasText(branch)) {
            return null;
        }
        return branch.trim();
    }

    private String normalizeToken(String token) {
        if (token == null) {
            return null;
        }
        return token.trim();
    }

    private String normalizePath(String path) {
        if (!StringUtils.hasText(path)) {
            return "";
        }
        return path.trim().replace("\\", "/").replaceFirst("^/+", "");
    }

    private boolean isReadableFile(String path) {
        return READABLE_EXTENSIONS.contains(extensionOf(path));
    }

    private String extensionOf(String path) {
        int index = path.lastIndexOf('.');
        if (index < 0) {
            return "";
        }
        return path.substring(index).toLowerCase(Locale.ROOT);
    }

    private String decodeContent(String content, String encoding) {
        if (!"base64".equalsIgnoreCase(encoding) || content == null) {
            throw new BadRequestException("지원하지 않는 파일 인코딩입니다.");
        }

        byte[] decoded = Base64.getMimeDecoder().decode(content);
        return new String(decoded, StandardCharsets.UTF_8);
    }

    private record RepositoryCoordinates(String url, String owner, String name) {
    }

    private record GithubRepositoryApiResponse(String default_branch) {
    }

    private record GithubBranchItem(String name) {
    }

    private record GithubContentItem(
            String type,
            String name,
            String path,
            Long size,
            String content,
            String encoding,
            String html_url
    ) {
    }

    private record GithubTreeResponse(List<GithubTreeItem> tree, Boolean truncated) {
    }

    private record GithubTreeItem(String path, String type, Long size) {
    }

    private static class MutableTreeNode {
        private final String name;
        private final String path;
        private final String type;
        private final Long size;
        private final String htmlUrl;
        private final Map<String, MutableTreeNode> children = new LinkedHashMap<>();

        private MutableTreeNode(String name, String path, String type, Long size, String htmlUrl) {
            this.name = name;
            this.path = path;
            this.type = type;
            this.size = size;
            this.htmlUrl = htmlUrl;
        }
    }
}
