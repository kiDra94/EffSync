import { reactive, computed } from 'vue';

/**
 * The task form's checks. #147 FE10: the messages are message keys
 * (validation.*), translated where they are shown; a deadline is a local
 * date and time (decision K5).
 */
export function useTaskValidation(existingTasks = []) {
    const errors = reactive({
        title: '',
        description: '',
        deadline: '',
        status: '',
        progress: ''
    });

    const warnings = reactive({
        deadline: '',
        status: ''
    });

    const hasErrors = computed(() => {
        return Object.values(errors).some(error => error !== '');
    });

    const clearError = (field) => {
        errors[field] = '';
    };

    const clearAllErrors = () => {
        Object.keys(errors).forEach(key => {
            errors[key] = '';
        });
    };

    const validateTitle = (title, currentTaskId = null) => {
        if (!title || typeof title !== 'string' || title.trim() === '') {
            errors.title = 'validation.titleRequired';
            return false;
        }

        if (title.trim().length < 3) {
            errors.title = 'validation.titleShort';
            return false;
        }

        if (title.length > 100) {
            errors.title = 'validation.titleLong';
            return false;
        }

        const isDuplicate = existingTasks.some(t =>
            t.title.toLowerCase().trim() === title.toLowerCase().trim() &&
            t.task_id !== currentTaskId
        );

        if (isDuplicate) {
            errors.title = 'validation.titleTaken';
            return false;
        }

        errors.title = '';
        return true;
    };

    const validateDescription = (description, priorityId) => {
        if (priorityId >= 3) {
            if (!description || description.trim().length < 10) {
                errors.description = 'validation.descriptionNeeded';
                return false;
            }
        }

        if (description && description.length > 500) {
            errors.description = 'validation.descriptionLong';
            return false;
        }

        errors.description = '';
        return true;
    };

    const validateDeadline = (deadline) => {
        if (!deadline) {
            errors.deadline = 'validation.deadlineRequired';
            warnings.deadline = '';
            return false;
        }

        // #147 FE10: a date without a time (DeadlineField sends only the date)
        if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
            errors.deadline = 'validation.deadlineTime';
            warnings.deadline = '';
            return false;
        }

        const selectedDate = new Date(deadline);
        const now = new Date();
        const maxDate = new Date();
        maxDate.setFullYear(maxDate.getFullYear() + 5);

        if (selectedDate <= now) {
            errors.deadline = 'validation.deadlinePast';
            warnings.deadline = '';
            return false;
        }

        if (selectedDate > maxDate) {
            errors.deadline = 'validation.deadlineFar';
            warnings.deadline = '';
            return false;
        }

        // #147 FE10: DeadlineField says how much time is left (P3); no warning here
        warnings.deadline = '';
        errors.deadline = '';
        return true;
    };

    const validateStatusProgress = (status, progress) => {
        errors.status = '';
        errors.progress = '';

        const progressNum = Number(progress);
        if (isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
            errors.progress = 'validation.progressRange';
            return false;
        }

        if (status === 'COMPLETED' && progressNum !== 100) {
            errors.progress = 'validation.completedNeeds100';
            return false;
        }

        // T100 (M16): an open task at 100 % may stay open; the checkbox completes it
        warnings.status =
            progressNum === 100 && status !== 'COMPLETED'
                ? 'validation.canComplete'
                : '';

        if (status === 'TODO' && progressNum > 0) {
            errors.progress = 'validation.todoNeeds0';
            return false;
        }

        return true;
    };

    const validateProgress = (progress) => {
        const progressNum = Number(progress);
        if (isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
            errors.progress = 'validation.progressRange';
            return false;
        }

        errors.progress = '';
        return true;
    };

    const validateAll = (taskData, currentTaskId = null) => {
        const isTitleValid = validateTitle(taskData.title, currentTaskId);
        const isDescriptionValid = validateDescription(taskData.description, taskData.priority_id);
        const isDeadlineValid = validateDeadline(taskData.deadline);
        const isStatusProgressValid = validateStatusProgress(taskData.status, taskData.progress);

        return isTitleValid && isDescriptionValid && isDeadlineValid && isStatusProgressValid;
    };

    return {
        errors,
        warnings,
        hasErrors,
        clearError,
        clearAllErrors,
        validateTitle,
        validateDescription,
        validateDeadline,
        validateProgress,
        validateStatusProgress,
        validateAll
    };
}
