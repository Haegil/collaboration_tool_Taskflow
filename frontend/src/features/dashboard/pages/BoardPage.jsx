import { DndContext, DragOverlay, useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BarChart3, CalendarDays, Filter, ListFilter, Plus, Search, X } from 'lucide-react';
import { useDashboardRouteContext } from '../DashboardRouteContext';

function DroppableColumn({ children, id }) {
  const { isOver, setNodeRef } = useDroppable({
    id: `column-${id}`,
    data: { status: id, type: 'column' },
  });

  return (
    <div className="task-list" data-over={isOver} ref={setNodeRef}>
      {children}
    </div>
  );
}

function DraggableTaskCard({ children, disabled, isTaskOverdue, onClick, task }) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: `task-${task.id}`,
    data: { task, type: 'task' },
    disabled,
  });

  return (
    <article
      className="task-card"
      data-dragging={isDragging}
      data-draggable={!disabled}
      data-overdue={isTaskOverdue}
      onClick={onClick}
      ref={setNodeRef}
      style={{
        transform: isDragging ? undefined : CSS.Translate.toString(transform),
        transition,
      }}
      {...(!disabled ? listeners : {})}
      {...(!disabled ? attributes : {})}
    >
      {children}
    </article>
  );
}

export function BoardPage() {
  const {
    activeBoardView,
    activeDragTask,
    allGroupedTasks,
    boardViews,
    canEditTasks,
    columns,
    creatingTaskStatus,
    deletingTaskId,
    editingTaskId,
    formatDate,
    formatDateTime,
    getTaskDateLabel,
    groupedTasks,
    handleDragCancel,
    handleDragEnd,
    handleDragOver,
    handleDragStart,
    hasActiveFilters,
    hasNoFilterResults,
    isFilterMenuOpen,
    isLoadingTasks,
    isOverdue,
    listDateFilter,
    listSort,
    listTasks,
    movingTaskId,
    openTaskDetail,
    report,
    searchQuery,
    searchResultCount,
    selectedProject,
    sensors,
    setActiveBoardView,
    setIsFilterMenuOpen,
    setListDateFilter,
    setListSort,
    setSearchQuery,
    setTimelineRange,
    shouldShowSearchResultMessage,
    startCreateTask,
    statusFilters,
    tasks,
    timelineData,
    timelineRange,
    toggleStatusFilter,
    unseenTaskIds,
    updatingTaskId,
  } = useDashboardRouteContext();

  if (!selectedProject) {
    return null;
  }

  return (
    <section className="board-panel">
        <div className="board-toolbar">
          <div className="board-tabs" aria-label="보드 보기">
            {boardViews.map((view) => (
              <button
                className="board-tab"
                data-active={activeBoardView === view.key}
                key={view.key}
                onClick={() => setActiveBoardView(view.key)}
                type="button"
              >
                {view.label}
              </button>
            ))}
            <label className="command-search board-search">
              <Search size={16} />
              <input
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="카드 제목 또는 설명 검색"
                type="text"
                value={searchQuery}
                aria-label="카드 검색"
              />
              {searchQuery ? (
                <button className="search-clear-button" onClick={() => setSearchQuery('')} type="button" aria-label="검색어 지우기">
                  <X size={14} />
                </button>
              ) : null}
            </label>
            {shouldShowSearchResultMessage ? (
              <span className="search-result-message" data-empty={hasNoFilterResults}>
                {hasNoFilterResults ? '검색 결과가 없습니다.' : `${searchResultCount}개의 카드를 발견했습니다.`}
              </span>
            ) : null}
          </div>
          {activeBoardView === 'timeline' || activeBoardView === 'list' ? (
            <div className="board-tools">
              <div
                className="overflow-menu-wrap"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setIsFilterMenuOpen(false);
                  }
                }}
              >
                <button
                  className="icon-button mini-icon-button"
                  onClick={() => setIsFilterMenuOpen((current) => !current)}
                  type="button"
                  aria-label="상태 필터"
                  aria-expanded={isFilterMenuOpen}
                >
                  <Filter size={15} />
                </button>
                {isFilterMenuOpen ? (
                  <div className="overflow-menu" role="menu" aria-label="상태 필터">
                    <div className="status-filter-group">
                      <Filter size={15} />
                      {columns.map((column) => (
                        <button
                          className="filter-chip"
                          data-active={statusFilters.includes(column.key)}
                          key={column.key}
                          onClick={() => toggleStatusFilter(column.key)}
                          type="button"
                        >
                          {column.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        {activeBoardView === 'board' ? (
          <DndContext
            sensors={sensors}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
          >
            <main className="board">
              {columns.map((column) => {
                const columnTasks = groupedTasks[column.key];

                return (
                  <section className="kanban-column" data-tone={column.tone} key={column.key}>
                    <header>
                      <h2>{column.label}</h2>
                      <div className="column-header-actions">
                        <span>{columnTasks.length}</span>
                        {canEditTasks ? (
                          <button
                            className="tiny-action-button"
                            disabled={creatingTaskStatus !== null || updatingTaskId !== null}
                            onClick={() => startCreateTask(column.key)}
                            type="button"
                            aria-label={`${column.label} 카드 추가`}
                          >
                            <Plus size={14} />
                          </button>
                        ) : null}
                      </div>
                    </header>
                    <DroppableColumn id={column.key}>
                      {isLoadingTasks ? <div className="column-empty compact-empty">카드를 불러오는 중입니다.</div> : null}
                      {!isLoadingTasks && columnTasks.length === 0 ? (
                        <div className="column-empty compact-empty">
                          <p>{hasActiveFilters ? '조건에 맞는 카드가 없습니다.' : '아직 카드가 없습니다.'}</p>
                        </div>
                      ) : null}
                      <SortableContext items={columnTasks.map((task) => `task-${task.id}`)} strategy={verticalListSortingStrategy}>
                        {columnTasks.map((task) => (
                          <DraggableTaskCard
                            disabled={
                              editingTaskId === task.id ||
                              deletingTaskId === task.id ||
                              movingTaskId !== null ||
                              !canEditTasks ||
                              creatingTaskStatus !== null ||
                              updatingTaskId !== null ||
                              hasActiveFilters
                            }
                            isTaskOverdue={isOverdue(task)}
                            key={task.id}
                            onClick={() => openTaskDetail(task)}
                            task={task}
                          >
                            <div className="task-card-header">
                              <div className="task-title-row"><h3>{task.title}</h3></div>
                              {unseenTaskIds.includes(task.id) ? (
                                <span className="task-unseen-alert" aria-label="확인하지 않은 변경 사항">!</span>
                              ) : null}
                            </div>
                            {task.description ? <p>{task.description}</p> : null}
                            <small className="task-date-line">{getTaskDateLabel(task)}</small>
                            {movingTaskId === task.id || deletingTaskId === task.id || updatingTaskId === task.id ? (
                              <small className="drag-hint">
                                {movingTaskId === task.id ? '이동 저장 중' : deletingTaskId === task.id ? '삭제 중' : '저장 중'}
                              </small>
                            ) : null}
                          </DraggableTaskCard>
                        ))}
                      </SortableContext>
                    </DroppableColumn>
                  </section>
                );
              })}
            </main>
            <DragOverlay>
              {activeDragTask ? (
                <article className="task-card task-card-overlay" data-overdue={isOverdue(activeDragTask)}>
                  <div className="task-card-header">
                    <div className="task-title-row"><h3>{activeDragTask.title}</h3></div>
                  </div>
                  {activeDragTask.description ? <p>{activeDragTask.description}</p> : null}
                  <small className="task-date-line">{getTaskDateLabel(activeDragTask)}</small>
                </article>
              ) : null}
            </DragOverlay>
          </DndContext>
        ) : null}
        {activeBoardView === 'timeline' ? (
          <section className="timeline-view" aria-label="카드 타임라인">
            <div className="view-toolbar">
              <div><h2>타임라인</h2></div>
              <div className="segmented-control" aria-label="타임라인 범위">
                {[7, 30].map((days) => (
                  <button data-active={timelineRange === days} key={days} onClick={() => setTimelineRange(days)} type="button">
                    {days === 7 ? '7일' : '30일'}
                  </button>
                ))}
              </div>
            </div>
            <div className="timeline-grid" style={{ '--timeline-days': timelineRange }}>
              <div className="timeline-task-head">카드</div>
              <div className="timeline-date-head">
                {timelineData.headers.map((header) => <span key={header.key}>{header.label}</span>)}
              </div>
              {timelineData.rows.length === 0 ? (
                <div className="timeline-empty"><CalendarDays size={20} />표시할 일정 카드가 없습니다.</div>
              ) : (
                timelineData.rows.map(({ overdueEndIndex, overdueStartIndex, plannedEndIndex, plannedStartIndex, task }) => (
                  <div className="timeline-row" key={task.id}>
                    <span className="timeline-task-name">
                      <strong>{task.title}</strong>
                      <small>{getTaskDateLabel(task)}</small>
                    </span>
                    <span className="timeline-track">
                      {plannedStartIndex !== null && plannedEndIndex !== null ? (
                        <button
                          className="timeline-bar"
                          data-status={task.status}
                          onClick={() => openTaskDetail(task)}
                          style={{ gridColumn: `${plannedStartIndex + 1} / ${plannedEndIndex + 2}` }}
                          type="button"
                        >
                          {task.status}
                        </button>
                      ) : null}
                      {overdueStartIndex !== null && overdueEndIndex !== null ? (
                        <button
                          className="timeline-bar timeline-overdue-bar"
                          data-status="OVERDUE"
                          onClick={() => openTaskDetail(task)}
                          style={{ gridColumn: `${overdueStartIndex + 1} / ${overdueEndIndex + 2}` }}
                          type="button"
                        >
                          지연
                        </button>
                      ) : null}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        ) : null}
        {activeBoardView === 'list' ? (
          <section className="list-view" aria-label="카드 리스트">
            <div className="view-toolbar">
              <div><h2>리스트</h2></div>
              <div className="list-controls">
                <label>
                  <ListFilter size={15} />
                  <select value={listDateFilter} onChange={(event) => setListDateFilter(event.target.value)} aria-label="날짜 필터">
                    <option value="all">전체 일정</option>
                    <option value="dueSoon">7일 내 마감</option>
                    <option value="overdue">지연</option>
                    <option value="noDate">날짜 없음</option>
                  </select>
                </label>
                <label>
                  정렬
                  <select value={listSort} onChange={(event) => setListSort(event.target.value)} aria-label="리스트 정렬">
                    <option value="updatedDesc">최근 수정순</option>
                    <option value="dueAsc">마감일 빠른순</option>
                    <option value="statusAsc">상태순</option>
                    <option value="titleAsc">제목순</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="task-table" role="table" aria-label="카드 목록">
              <div className="task-table-row task-table-head" role="row">
                <span>카드</span><span>상태</span><span>시작</span><span>마감</span><span>완료</span><span>수정일</span>
              </div>
              {listTasks.length === 0 ? (
                <div className="table-empty">조건에 맞는 카드가 없습니다.</div>
              ) : (
                listTasks.map((task) => (
                  <button className="task-table-row task-table-button" key={task.id} onClick={() => openTaskDetail(task)} role="row" type="button">
                    <span><strong>{task.title}</strong><small>{task.description || '설명 없음'}</small></span>
                    <span data-status={task.status}>{task.status}</span>
                    <span>{formatDate(task.startDate)}</span>
                    <span data-overdue={isOverdue(task)}>{formatDate(task.dueDate)}</span>
                    <span>{formatDate(task.completedDate)}</span>
                    <span>{formatDateTime(task.updatedAt ?? task.createdAt)}</span>
                  </button>
                ))
              )}
            </div>
          </section>
        ) : null}
        {activeBoardView === 'report' ? (
          <section className="report-view" aria-label="프로젝트 리포트">
            <div className="view-toolbar">
              <div><h2>리포트</h2></div>
              <BarChart3 size={20} />
            </div>
            <div className="report-grid">
              <article><span>완료율</span><strong>{report.completionRate}%</strong><small>{report.completed} / {report.total} 완료</small></article>
              <article><span>지연 카드</span><strong>{report.overdue}</strong><small>마감일이 지난 미완료 카드</small></article>
              <article><span>7일 내 마감</span><strong>{report.dueSoon}</strong><small>이번 주 우선 확인</small></article>
              <article>
                <span>일정 입력률</span>
                <strong>{report.total === 0 ? 0 : Math.round((report.datedTasks / report.total) * 100)}%</strong>
                <small>{report.datedTasks}개 카드에 날짜 있음</small>
              </article>
            </div>
            <div className="report-breakdown">
              {columns.map((column) => (
                <div key={column.key}>
                  <span>{column.label}</span>
                  <strong>{allGroupedTasks[column.key].length}</strong>
                  <div>
                    <i style={{ width: `${tasks.length === 0 ? 0 : (allGroupedTasks[column.key].length / tasks.length) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
    </section>
  );
}
