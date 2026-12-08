import { describe, it, expect, vi, beforeEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';

const { fetchMetrics } = vi.hoisted(() => ({ fetchMetrics: vi.fn() }));
vi.mock('@/api/metrics', () => ({ fetchMetrics }));
// jsdom has no canvas: the charts are stubs that keep their data
vi.mock('vue-chartjs', () => ({
  Line: { name: 'Line', props: ['data', 'options'], template: '<div class="line-stub" />' },
  Doughnut: { name: 'Doughnut', props: ['data', 'options'], template: '<div class="doughnut-stub" />' },
}));

import ProjectProgressList from './ProjectProgressList.vue';
import TopMembersList from './TopMembersList.vue';

// M25: the components read through the real metrics store, on the mocked API
beforeEach(() => {
  vi.clearAllMocks();
  setActivePinia(createPinia());
});

// GOALS.md M24: the dashboard elements of FA-30 to FA-35 (the trends: TrendChart.spec.js)
describe('ProjectProgressList (FA-30, FA-34)', () => {
  it('shows each active project with a progress bar', async () => {
    fetchMetrics.mockResolvedValue([
      { task_id: 1, title: 'Diplomarbeit', deadline: null, subtask_count: 4, progress: 75 },
      { task_id: 2, title: 'Referat', deadline: null, subtask_count: 0, progress: 30 },
    ]);
    const wrapper = mount(ProjectProgressList, { global: { stubs: { RouterLink: true } } });
    await flushPromises();

    expect(fetchMetrics).toHaveBeenCalledWith('projects');
    const projects = wrapper.findAll('.project');
    expect(projects).toHaveLength(2);
    expect(projects[0].text()).toContain('Diplomarbeit');
    expect(projects[0].find('.ui-progress__fill').attributes('style')).toContain('width: 75%');
    // #147 FE7: the subtask count next to the title
    expect(projects[0].text()).toContain('4 Teilaufgaben');
    expect(projects[0].find('[role="progressbar"]').attributes('aria-valuenow')).toBe('75');
  });

  it('says when there are no active projects', async () => {
    fetchMetrics.mockResolvedValue([]);
    const wrapper = mount(ProjectProgressList, { global: { stubs: { RouterLink: true } } });
    await flushPromises();

    expect(wrapper.text()).toContain('Keine aktiven Projekte.');
  });

  // review M24: a failed request is an error, not "no projects"
  it('shows an error when the projects fail to load', async () => {
    fetchMetrics.mockRejectedValue(new Error('500'));
    const wrapper = mount(ProjectProgressList, { global: { stubs: { RouterLink: true } } });
    await flushPromises();

    expect(wrapper.text()).toContain('konnten nicht geladen werden');
    expect(wrapper.text()).not.toContain('Keine aktiven Projekte');
  });
});

describe('TopMembersList (FA-35)', () => {
  it('ranks the members by completed tasks', async () => {
    fetchMetrics.mockResolvedValue([
      { user_id: 5, firstname: 'Laura', lastname: 'Gruber', completed: 3 },
      { user_id: 4, firstname: 'Felix', lastname: 'Fuchs', completed: 1 },
    ]);
    const wrapper = mount(TopMembersList);
    await flushPromises();

    expect(fetchMetrics).toHaveBeenCalledWith('top-members');
    const rows = wrapper.findAll('.member');
    expect(rows.map((row) => row.find('.rank').text())).toEqual(['1', '2']);
    expect(rows[0].text()).toContain('Laura Gruber');
    expect(rows[0].find('.member__count').text()).toBe('3');
  });
});
