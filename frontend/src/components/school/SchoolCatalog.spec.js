import { describe, it, expect, vi, afterEach } from 'vitest';
import { flushPromises, mount, config } from '@vue/test-utils';
import { reactive } from 'vue';
import SchoolCatalog from './SchoolCatalog.vue';

config.global.stubs = { ...config.global.stubs, teleport: true };

// GOALS.md M36: the catalog behind the subject, room and (#147 FE14)
// department pages: list, create, edit and delete on a store
describe('SchoolCatalog', () => {
  const fields = [
    { key: 'name', label: 'Raum', required: true },
    { key: 'building', label: 'Gebäude' },
    { key: 'capacity', label: 'Plätze', type: 'number' },
  ];
  const texts = {
    title: 'Räume', sub: 'Die Räume der Schule.', add: 'Neuer Raum', newTitle: 'Neuer Raum', editTitle: 'Raum bearbeiten',
    deleteTitle: 'Raum löschen?', emptyTitle: 'Noch keine Räume.', emptyText: 'Lege den ersten Raum an.', search: 'Räume durchsuchen',
  };
  const mountWith = (items, props = {}) => {
    const store = reactive({
      items, loading: false, error: null,
      load: vi.fn().mockResolvedValue(), add: vi.fn().mockResolvedValue(), edit: vi.fn().mockResolvedValue(), remove: vi.fn().mockResolvedValue(),
    });
    const wrapper = mount(SchoolCatalog, { props: { store, idKey: 'room_id', fields, texts, ...props }, attachTo: document.body });
    return { wrapper, store };
  };
  afterEach(() => { document.body.innerHTML = ''; });

  it('loads the list and shows its rows', () => {
    const { wrapper, store } = mountWith([{ room_id: 1, name: 'EDV 1', building: 'Altbau', capacity: 30 }]);

    expect(store.load).toHaveBeenCalled();
    expect(wrapper.find('h1').text()).toBe('Räume');
    expect(wrapper.text()).toContain('EDV 1');
    expect(wrapper.text()).toContain('Altbau');
  });

  it('says how to start when the list is empty', () => {
    const { wrapper } = mountWith([]);
    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Räume.');
    expect(wrapper.find('.ui-empty').text()).toContain('Lege den ersten Raum an.');
  });

  it('creates without the empty optional fields and with numbers as numbers', async () => {
    const { wrapper, store } = mountWith([]);

    await wrapper.find('[data-test="add"]').trigger('click');
    await wrapper.find('#name').setValue('Werkstatt');
    await wrapper.find('#capacity').setValue('16');
    await wrapper.find('form').trigger('submit');

    expect(store.add).toHaveBeenCalledWith({ name: 'Werkstatt', capacity: 16 });
  });

  it('asks for the required field before saving', async () => {
    const { wrapper, store } = mountWith([]);
    await wrapper.find('[data-test="add"]').trigger('click');
    await wrapper.find('form').trigger('submit');
    expect(wrapper.text()).toContain('Bitte füll dieses Feld aus.');
    expect(store.add).not.toHaveBeenCalled();
  });

  // review M36: clearing an optional field on edit clears it in the database
  it('sends an emptied optional field as null when editing', async () => {
    const { wrapper, store } = mountWith([{ room_id: 1, name: 'EDV 1', building: 'Altbau', capacity: 30 }]);

    await wrapper.find('button[title="Bearbeiten"]').trigger('click');
    await wrapper.find('#building').setValue('');
    await wrapper.find('form').trigger('submit');

    expect(store.edit).toHaveBeenCalledWith(1, { name: 'EDV 1', building: null, capacity: 30 });
  });

  // FE14: the store's error shows in the open dialog
  it("shows a save error in the form and a delete refusal in the question", async () => {
    const { wrapper, store } = mountWith([{ room_id: 1, name: 'EDV 1' }]);
    store.add.mockImplementation(async () => { store.error = { text: 'Name schon vergeben' }; throw new Error('409'); });
    store.remove.mockImplementation(async () => { store.error = { text: 'wird noch verwendet' }; throw new Error('409'); });
    await wrapper.find('[data-test="add"]').trigger('click');
    await wrapper.find('#name').setValue('EDV 1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('Name schon vergeben');
    await wrapper.find('[data-test="cancel"]').trigger('click');

    await wrapper.find('button[title="Löschen"]').trigger('click');
    await wrapper.find('[data-test="confirm-delete"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('wird noch verwendet');
  });

  it('deletes after the confirmation', async () => {
    const { wrapper, store } = mountWith([{ room_id: 1, name: 'EDV 1' }]);

    await wrapper.find('button[title="Löschen"]').trigger('click');
    await wrapper.find('[data-test="confirm-delete"]').trigger('click');
    await flushPromises();

    expect(store.remove).toHaveBeenCalledWith(1);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  // FE14: departments are deleted only after typing their exact name
  it('asks for the exact name when confirmName is set, with read-only columns', async () => {
    const { wrapper, store } = mountWith([{ room_id: 1, name: 'Informatik', class_count: 4 }], {
      confirmName: true, columns: [{ key: 'class_count', label: 'Klassen' }],
    });
    expect(wrapper.find('tbody').text()).toContain('4');
    await wrapper.find('button[title="Löschen"]').trigger('click');
    expect(wrapper.find('[data-test="confirm-delete"]').attributes('disabled')).toBeDefined();
    await wrapper.find('#confirm-name').setValue('Informatik');
    await wrapper.find('[data-test="confirm-delete"]').trigger('click');
    await flushPromises();
    expect(store.remove).toHaveBeenCalledWith(1);
  });

  // FE14 review: Escape from a field (e.g. closing autocomplete) keeps what was typed
  it('keeps the form open on Escape from a field', async () => {
    const { wrapper } = mountWith([]);
    await wrapper.find('[data-test="add"]').trigger('click');
    await wrapper.find('#name').setValue('Werkstatt');
    await wrapper.find('#name').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('#name').element.value).toBe('Werkstatt');
  });
});
