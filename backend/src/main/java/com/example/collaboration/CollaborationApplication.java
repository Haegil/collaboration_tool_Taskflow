package com.example.collaboration;

import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.Properties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.util.StringUtils;

@SpringBootApplication
public class CollaborationApplication {

	private static final String DEFAULT_PROJECT_ENVIRONMENT = "DEV";
	private static final String PROJECT_ENVIRONMENT_PROPERTY = "project_environment";

	public static void main(String[] args) {
		applyProjectEnvironmentProfile();
		SpringApplication.run(CollaborationApplication.class, args);
	}

	private static void applyProjectEnvironmentProfile() {
		if (StringUtils.hasText(System.getProperty("spring.profiles.active"))
				|| StringUtils.hasText(System.getenv("SPRING_PROFILES_ACTIVE"))) {
			return;
		}

		String environment = resolveProjectEnvironment();
		System.setProperty("spring.profiles.active", "PROD".equals(environment) ? "prod" : "dev");
	}

	private static String resolveProjectEnvironment() {
		String environment = System.getenv("PROJECT_ENVIRONMENT");

		if (!StringUtils.hasText(environment)) {
			environment = loadProjectEnvironmentProperty();
		}

		return StringUtils.hasText(environment)
				? environment.trim().toUpperCase(Locale.ROOT)
				: DEFAULT_PROJECT_ENVIRONMENT;
	}

	private static String loadProjectEnvironmentProperty() {
		Properties properties = new Properties();

		try (InputStream inputStream = CollaborationApplication.class
				.getClassLoader()
				.getResourceAsStream("application.properties")) {
			if (inputStream == null) {
				return null;
			}
			properties.load(inputStream);
		} catch (IOException ignored) {
			return null;
		}

		return resolveEnvironmentPlaceholder(properties.getProperty(PROJECT_ENVIRONMENT_PROPERTY));
	}

	private static String resolveEnvironmentPlaceholder(String value) {
		if (!StringUtils.hasText(value)) {
			return null;
		}

		String trimmed = value.trim();
		if (!trimmed.startsWith("${") || !trimmed.endsWith("}")) {
			return trimmed;
		}

		String expression = trimmed.substring(2, trimmed.length() - 1);
		int separatorIndex = expression.indexOf(':');
		String environmentName = separatorIndex >= 0 ? expression.substring(0, separatorIndex) : expression;
		String defaultValue = separatorIndex >= 0 ? expression.substring(separatorIndex + 1) : null;
		String environmentValue = System.getenv(environmentName);

		return StringUtils.hasText(environmentValue) ? environmentValue : defaultValue;
	}
}
