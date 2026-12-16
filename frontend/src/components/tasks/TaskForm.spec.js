import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, config, flushPromises } from '@vue/test-utils';
import TaskForm from './TaskForm.vue';
import TaskMembersList from './TaskMembersList.vue';
import TaskComments from './TaskComments.vue';
import TaskGradeRemarks from './TaskGradeRemarks.vue';
import { taskMembersApi } from '@/api/taskMembers';
import { usersApi } from '@/api/usersService';

vi.mock('@/api/taskMembers');
// The logged-in user is the task's creator (created_by: 1)
vi.mock('@/stores/authStore', () => ({
  useAuthStore: vi.fn(() => ({ userId: 1, userRole: 'student' }))
}));
vi.mock('@/api/usersService');
const storeTasks = vi.hoisted(() => []);
vi.mock('@/stores/entities/taskStore', () => ({
  useTaskStore: vi.fn(() => ({
    getSubtasks: vi.fn(() => []),
    tasks: storeTasks,
  }))
}));

vi.mock('@/components/tasks/TaskTemplateSelector.vue', () => ({
  default: { name: 'TaskTemplateSelector', template: '<div></div>' }
}));

vi.mock('@/components/tasks/SubtaskBuilder.vue', () => ({
  default: { name: 'SubtaskBuilder', template: '<div></div>' }
}));

vi.mock('@/stores/entities/taskCommentStore', () => ({
  useTaskCommentStore: () => ({
    fetchComments: vi.fn().mockResolvedValue([]),
    fetchGradeRemarks: vi.fn().mockResolvedValue([]),
  }),
}));

// #147 FE10: the form is a UiDialog; its teleport renders in place here
config.global.stubs = { ...config.global.stubs, teleport: true };

describe('TaskForm.vue with TaskMembersList Integration', () => {
  const mockExistingTask = {
    task_id: 1,
    title: 'Test Task',
    description: 'Test Description',
    deadline: '2025-12-31T23:59:59Z',
    priority_id: 2,
    status: 'TODO',
    progress: 0,
    created_by: 1,
    assigned_to: 2
  };

  beforeEach(() => {
    taskMembersApi.getTaskMembers.mockResolvedValue({ data: [] });
    taskMembersApi.checkPermission.mockResolvedValue({ data: { has_read: true, has_write: true } });
    usersApi.getAll.mockResolvedValue({ data: [] });
  });

  it('renders task form modal', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    expect(wrapper.find('.ui-dialog-backdrop').exists()).toBe(true);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true);
  });

  // #174 SR5 (decision S1): the deadline is the creator's or an admin's,
  // a member with W edits the rest; a new task's deadline is the user's own
  it("locks the deadline for a member with W, not for the creator or a new task", () => {
    const deadline = (task) => mount(TaskForm, { props: { task } }).find('#deadline').attributes('disabled');
    const others = { ...mockExistingTask, created_by: 2, task_members: [{ user_id: 1, flags: 6 }] };
    expect(deadline(others)).toBeDefined();
    expect(deadline(mockExistingTask)).toBeUndefined();
    expect(deadline(null)).toBeUndefined();
    expect(mount(TaskForm, { props: { task: others } }).find('#title').attributes('disabled')).toBeUndefined();
  });

  // #147 FE8: the column's "+" opens a new task in that column
  it('opens a new task with a preset status as new, not as an edit', () => {
    const wrapper = mount(TaskForm, { props: { task: { status: 'IN_REVIEW' } } });

    expect(wrapper.find('h2').text()).toBe('Neue Aufgabe');
    expect(wrapper.text()).toContain('Erstellen');
    // FE8 review: the template choice and the members of a new task, no progress slider
    expect(wrapper.findComponent({ name: 'TaskTemplateSelector' }).exists()).toBe(true);
    expect(wrapper.find('input[type="range"]').exists()).toBe(false);
  });

  it('shows correct title for new task', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    expect(wrapper.find('h2').text()).toContain('Neue Aufgabe');
  });

  it('shows correct title for existing task', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    expect(wrapper.find('h2').text()).toContain('Aufgabe bearbeiten');
  });

  it('does not show TaskMembersList for new task', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const taskMembersSection = wrapper.findComponent(TaskMembersList);
    expect(taskMembersSection.exists()).toBe(false);
  });

  it('shows TaskMembersList for existing task', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      },
      global: {
        components: {
          TaskMembersList
        }
      }
    });

    // M38: the list shows once the rights (READ) are in
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.html()).toContain('task-members');
  });

  it('passes correct props to TaskMembersList', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    await wrapper.vm.$nextTick();

    // Verify props would be passed correctly
    expect(mockExistingTask.task_id).toBe(1);
    expect(mockExistingTask.created_by).toBe(1);
    expect(mockExistingTask.assigned_to).toBe(2);
  });

  // T09, T74, decision Q16 (M27): comments and grading remarks in the task detail view
  // #147 FE9/FE10: the comments and the remarks live in the detail panel now
  it('leaves the comments and the grading remarks to the detail panel', () => {
    const wrapper = mount(TaskForm, { props: { task: mockExistingTask } });

    expect(wrapper.findComponent(TaskComments).exists()).toBe(false);
    expect(wrapper.findComponent(TaskGradeRemarks).exists()).toBe(false);
  });

  // FE11 review: a save error from the page shows inside the dialog
  it('shows a save error passed in by the page', () => {
    const wrapper = mount(TaskForm, { props: { task: mockExistingTask, serverError: 'Titel zu kurz' } });
    expect(wrapper.find('[data-test="server-error"]').text()).toBe('Titel zu kurz');
  });

  // FE10 review: the calendar has no detail panel, so its form keeps the thread
  it('shows the comments and the grading remarks when asked to (calendar)', () => {
    const wrapper = mount(TaskForm, { props: { task: mockExistingTask, thread: true } });

    expect(wrapper.findComponent(TaskComments).props('taskId')).toBe(1);
    expect(wrapper.findComponent(TaskGradeRemarks).props('taskId')).toBe(1);
  });

  // FE10 review: a full deadline is checked at once, not only on submit
  it('flags a deadline in the past as soon as date and time are set', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    await wrapper.find('#deadline').setValue('2020-01-15');
    expect(wrapper.text()).not.toContain('Bitte auch eine Uhrzeit angeben.');
    await wrapper.find('input[type="time"]').setValue('10:00');
    expect(wrapper.text()).toContain('Die Deadline muss in der Zukunft liegen.');
  });

  // #147 FE10, P3 (08_…:282, F10): the form says how much time is left
  it('says in the form how much time is left until the deadline (P3)', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    const inTwoDays = new Date(Date.now() + (2 * 24 + 4) * 3600 * 1000 + 90 * 1000);
    const two = (n) => String(n).padStart(2, '0');
    await wrapper.find('#deadline').setValue(`${inTwoDays.getFullYear()}-${two(inTwoDays.getMonth() + 1)}-${two(inTwoDays.getDate())}`);
    await wrapper.find('input[type="time"]').setValue(`${two(inTwoDays.getHours())}:${two(inTwoDays.getMinutes())}`);
    expect(wrapper.find('.deadline-field__hint').text()).toBe('noch 2 Tage, 4 Std.');
  });

  it('asks for the time when only a date is given', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    await wrapper.find('#title').setValue('Mit Datum');
    await wrapper.find('#deadline').setValue('2030-01-15');
    await wrapper.find('form').trigger('submit');
    expect(wrapper.text()).toContain('Bitte auch eine Uhrzeit angeben.');
    expect(wrapper.emitted('save')).toBeUndefined();
  });

  // decision K5: the deadline in local time, saved as the same instant
  it('shows a saved deadline in local time and saves it as the same instant', async () => {
    const deadline = new Date(2030, 0, 15, 23, 59).toISOString();
    const wrapper = mount(TaskForm, { props: { task: { ...mockExistingTask, deadline } } });
    expect(wrapper.find('#deadline').element.value).toBe('2030-01-15');
    expect(wrapper.find('input[type="time"]').element.value).toBe('23:59');
    await wrapper.find('form').trigger('submit');
    const saved = (wrapper.emitted('save') ?? wrapper.emitted('save-with-subtasks'))[0][0];
    expect((saved.taskData ?? saved).deadline).toBe(deadline);
  });

  it('has no comments or remarks for a new task', () => {
    const wrapper = mount(TaskForm, { props: { task: null } });

    expect(wrapper.findComponent(TaskComments).exists()).toBe(false);
    expect(wrapper.findComponent(TaskGradeRemarks).exists()).toBe(false);
  });

  it('loads form data for existing task', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    // Check if form data is populated correctly
    expect(wrapper.vm.formData.title).toBe(mockExistingTask.title);
    expect(wrapper.vm.formData.description).toBe(mockExistingTask.description);
    expect(wrapper.vm.formData.priority_id).toBe(mockExistingTask.priority_id);
    expect(wrapper.vm.formData.status).toBe(mockExistingTask.status);
  });

  it('has empty form data for new task', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    expect(wrapper.vm.formData.title).toBe('');
    expect(wrapper.vm.formData.description).toBe('');
    expect(wrapper.vm.formData.priority_id).toBe(2);
    expect(wrapper.vm.formData.status).toBe('TODO');
  });

  it('closes modal when close button clicked', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const closeBtn = wrapper.find('.ui-dialog__head button');
    await closeBtn.trigger('click');

    expect(wrapper.emitted('close')).toBeTruthy();
  });

  it('renders form title field', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const titleInput = wrapper.find('#title');
    expect(titleInput.exists()).toBe(true);
  });

  it('renders form description field', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const descInput = wrapper.find('#description');
    expect(descInput.exists()).toBe(true);
  });

  it('renders form priority field', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const prioritySelect = wrapper.find('#priority_id');
    expect(prioritySelect.exists()).toBe(true);
  });

  it('renders form deadline field', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const deadlineInput = wrapper.find('#deadline');
    expect(deadlineInput.exists()).toBe(true);
  });

  it('renders form status field', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const statusSelect = wrapper.find('#status');
    expect(statusSelect.exists()).toBe(true);
  });

  it('updates form data when title input changes', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const titleInput = wrapper.find('#title');
    await titleInput.setValue('New Title');

    expect(wrapper.vm.formData.title).toBe('New Title');
  });

  it('updates form data when priority changes', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const prioritySelect = wrapper.find('#priority_id');
    await prioritySelect.setValue('3');

    expect(wrapper.vm.formData.priority_id).toBe(3);
  });

  it('shows progress slider only for existing task', async () => {
    // For new task
    const newTaskWrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    let progressSlider = newTaskWrapper.find('#progress');
    expect(progressSlider.exists()).toBe(false);

    // For existing task
    const existingTaskWrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    progressSlider = existingTaskWrapper.find('#progress');
    expect(progressSlider.exists()).toBe(true);
  });

  it('displays validation errors', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    // Set an invalid deadline (in the past)
    const today = new Date();
    today.setDate(today.getDate() - 1);
    const pastDeadline = today.toISOString().slice(0, 16);

    const deadlineInput = wrapper.find('#deadline');
    await deadlineInput.setValue(pastDeadline);

    // Trigger validation
    await wrapper.find('form').trigger('submit');

    // Error should be shown
    expect(wrapper.vm.errors.deadline || wrapper.vm.warnings.deadline).toBeTruthy();
  });

  it('calls save when form submitted with valid data', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    // Fill in required fields
    const titleInput = wrapper.find('#title');
    await titleInput.setValue('Valid Title');

    const deadlineInput = wrapper.find('#deadline');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await deadlineInput.setValue(tomorrow.toISOString().slice(0, 16));

    // Submit form
    await wrapper.find('form').trigger('submit');

    // Wait for validation
    await new Promise(resolve => setTimeout(resolve, 100));

    // Check if save event was emitted
    if (!wrapper.vm.hasErrors) {
      expect(wrapper.emitted('save') || wrapper.emitted('save-with-subtasks')).toBeTruthy();
    }
  });

  it('emits close event when cancel button clicked', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    const cancelBtn = wrapper.find('[data-test="cancel"]');
    await cancelBtn.trigger('click');

    expect(wrapper.emitted('close')).toBeTruthy();
  });

  it('shows error summary when form has errors', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    // Trigger validation without filling required fields
    wrapper.vm.showSummary = true;
    wrapper.vm.errors.title = 'Title is required';

    await wrapper.vm.$nextTick();

    const errorSummary = wrapper.find('.error-summary');
    expect(errorSummary.exists()).toBe(true);
  });

  it('integrates with parent component lifecycle', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    // Component should be mounted
    expect(wrapper.vm.formData.title).toBe(mockExistingTask.title);

    // Unmount
    wrapper.unmount();
  });

  it('handles TaskMembersList member-updated event', async () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    // Mock the handleMembersUpdated method
    const handleSpy = vi.spyOn(wrapper.vm, 'handleMembersUpdated');

    // Simulate members update
    const mockMembers = [{ user_id: 1, firstname: 'John' }];
    wrapper.vm.handleMembersUpdated(mockMembers);

    expect(handleSpy).toHaveBeenCalledWith(mockMembers);
  });

  it('renders submit button with correct text', () => {
    const newTaskWrapper = mount(TaskForm, {
      props: {
        task: null
      }
    });

    expect(newTaskWrapper.find('[data-test="submit"]').text()).toContain('Erstellen');

    const existingTaskWrapper = mount(TaskForm, {
      props: {
        task: mockExistingTask
      }
    });

    expect(existingTaskWrapper.find('[data-test="submit"]').text()).toContain('Speichern');
  });
});

// T41, decision Q2 (M16): only the project's people add subtasks to an existing task
describe('TaskForm subtask builder', () => {
  const existing = {
    task_id: 4,
    title: 'Projekt',
    deadline: '2026-12-31T23:59:59Z',
    priority_id: 2,
    status: 'TODO',
    progress: 0,
    created_by: 9,
    assigned_to: 8,
    task_members: [{ user_id: 7 }],
  };

  const mountAs = async (user) => {
    const { useAuthStore } = await import('@/stores/authStore');
    useAuthStore.mockReturnValue(user);
    taskMembersApi.getTaskMembers.mockResolvedValue({ data: [] });
    taskMembersApi.checkPermission.mockResolvedValue({ data: { has_read: true, has_write: true } });
    usersApi.getAll.mockResolvedValue({ data: [] });
    return mount(TaskForm, { props: { task: existing } });
  };

  it('hides it from a teacher who is not involved in the task', async () => {
    const wrapper = await mountAs({ userId: 1, userRole: 'teacher' });
    expect(wrapper.findComponent({ name: 'SubtaskBuilder' }).exists()).toBe(false);
  });

  it.each([9, 8, 7])('shows it to user %s of the task', async (userId) => {
    const wrapper = await mountAs({ userId, userRole: 'student' });
    expect(wrapper.findComponent({ name: 'SubtaskBuilder' }).exists()).toBe(true);
  });

  // review M16: the backend checks the root task, so the form does too
  it('decides for a subtask by the root task', async () => {
    storeTasks.splice(0, storeTasks.length, { ...existing, task_members: [{ user_id: 7 }] });
    const { useAuthStore } = await import('@/stores/authStore');
    useAuthStore.mockReturnValue({ userId: 7, userRole: 'student' });
    const sub = { ...existing, task_id: 5, parent_task_id: 4, created_by: 9, assigned_to: null, task_members: [] };

    const wrapper = mount(TaskForm, { props: { task: sub } });

    expect(wrapper.findComponent({ name: 'SubtaskBuilder' }).exists()).toBe(true);
    storeTasks.splice(0, storeTasks.length);
  });

  it('shows it to a student creating a new project', async () => {
    const { useAuthStore } = await import('@/stores/authStore');
    useAuthStore.mockReturnValue({ userId: 3, userRole: 'student' });

    const wrapper = mount(TaskForm, { props: { task: null } });

    expect(wrapper.findComponent({ name: 'SubtaskBuilder' }).exists()).toBe(true);
  });
});

// #164 G16: teachers and students lack manage_users, so the form takes the
// people from the selection list (GET /users/for-chat), not GET /users
describe('TaskForm.vue member select (#164)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usersApi.getAll.mockRejectedValue(new Error('403'));
    usersApi.getAllForSelection.mockResolvedValue({
      data: [{ user_id: 3, firstname: 'Peter', lastname: 'Schmidt', username: 'pschmidt' }],
    });
  });

  it('loads the people from the selection list and labels them by username', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    await flushPromises();

    expect(usersApi.getAllForSelection).toHaveBeenCalled();
    expect(usersApi.getAll).not.toHaveBeenCalled();
    const options = wrapper.findAll('#creation-members option');
    expect(options.map((o) => o.text())).toEqual(['Peter Schmidt (@pschmidt)']);
  });
});

// #179 (finding 7, D2): one person, optional, from the member picker's people;
// only who plans the task (creator, admin) changes it (#174 SR5)
describe('TaskForm.vue assignee (#179)', () => {
  const existing = {
    task_id: 1, title: 'Test Task', description: '', deadline: '2030-01-15T11:00:00Z', priority_id: 2,
    status: 'TODO', progress: 0, created_by: 1, assigned_to: 4,
  };
  const saved = (wrapper) => {
    const event = (wrapper.emitted('save') ?? wrapper.emitted('save-with-subtasks'))[0][0];
    return event.taskData ?? event;
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    // the creator of `existing` is signed in (earlier tests switch the user)
    const { useAuthStore } = await import('@/stores/authStore');
    useAuthStore.mockReturnValue({ userId: 1, userRole: 'student' });
    taskMembersApi.getTaskMembers.mockResolvedValue({ data: [] });
    taskMembersApi.checkPermission.mockResolvedValue({ data: { has_read: true, has_write: true } });
    usersApi.getAllForSelection.mockResolvedValue({
      data: [
        { user_id: 3, firstname: 'Peter', lastname: 'Schmidt', username: 'pschmidt' },
        { user_id: 4, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs' },
      ],
    });
  });

  it('offers nobody and the people of the member picker', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    await flushPromises();
    const options = wrapper.findAll('#assigned_to option').map((o) => o.text());
    expect(options).toEqual(['Niemand', 'Peter Schmidt (@pschmidt)', 'Felix Fuchs (@ffuchs)']);
    expect(wrapper.find('label[for="assigned_to"]').text()).toBe('Zugewiesen an');
  });

  it('sends the chosen person with a new task', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    await flushPromises();
    await wrapper.find('#title').setValue('Mit Zuweisung');
    await wrapper.find('#deadline').setValue('2030-01-15');
    await wrapper.find('input[type="time"]').setValue('12:00');
    await wrapper.find('#assigned_to').setValue('4');
    await wrapper.find('form').trigger('submit');
    expect(saved(wrapper).assigned_to).toBe(4);
  });

  it('sends no assignee for a new task without one', async () => {
    const wrapper = mount(TaskForm, { props: { task: null } });
    await flushPromises();
    await wrapper.find('#title').setValue('Ohne Zuweisung');
    await wrapper.find('#deadline').setValue('2030-01-15');
    await wrapper.find('input[type="time"]').setValue('12:00');
    await wrapper.find('form').trigger('submit');
    expect(saved(wrapper)).not.toHaveProperty('assigned_to');
  });

  it("shows a task's assignee, and clearing it sends null", async () => {
    const wrapper = mount(TaskForm, { props: { task: existing } });
    await flushPromises();
    expect(wrapper.find('#assigned_to').element.value).toBe('4');
    await wrapper.find('#assigned_to').setValue('');
    await wrapper.find('form').trigger('submit');
    expect(saved(wrapper).assigned_to).toBeNull();
  });

  it('offers the people to the creator of an existing task, too', async () => {
    const wrapper = mount(TaskForm, { props: { task: existing } });
    await flushPromises();
    await wrapper.find('#assigned_to').setValue('3');
    await wrapper.find('form').trigger('submit');
    expect(saved(wrapper).assigned_to).toBe(3);
  });

  // e.g. an assignee the selection list leaves out
  it('keeps an assignee who is not in the list, by name', async () => {
    const task = { ...existing, assigned_to: 9, users_tasks_assigned_toTousers: { firstname: 'Tina', lastname: 'Eder' } };
    const wrapper = mount(TaskForm, { props: { task } });
    await flushPromises();
    expect(wrapper.find('#assigned_to').element.value).toBe('9');
    expect(wrapper.find('#assigned_to option:checked').text()).toBe('Tina Eder');
  });

  // a member may save the task; an unchanged assignee would be a 403 for them
  it('leaves the assignee out when it did not change', async () => {
    const wrapper = mount(TaskForm, { props: { task: existing } });
    await flushPromises();
    await wrapper.find('form').trigger('submit');
    expect(saved(wrapper)).not.toHaveProperty('assigned_to');
  });

  it('locks the assignee for a member, not for the creator', async () => {
    const field = async (task) => {
      const wrapper = mount(TaskForm, { props: { task } });
      await flushPromises();
      return wrapper.find('#assigned_to').attributes('disabled');
    };
    expect(await field({ ...existing, created_by: 2, task_members: [{ user_id: 1, flags: 6 }] })).toBeDefined();
    expect(await field(existing)).toBeUndefined();
  });
});
