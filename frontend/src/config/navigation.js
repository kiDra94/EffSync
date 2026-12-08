import {
    House, SquareCheckBig, CalendarDays, MessagesSquare, FolderOpen, NotebookPen, Copy,
    UsersRound, Clock3, GraduationCap, Settings, ScrollText, BookOpen, DoorOpen, Building2,
} from '@lucide/vue';

/**
 * #147 FE5: the app's navigation per role, the one source for the sidebar, the
 * phone bottom bar and the "Mehr" sheet. Every area has a labelled entry (W2,
 * W3); administration sits behind the gear in the sidebar (T76, 07_…:35).
 */
const item = (id, routeName, icon, labelKey) => ({ id, to: { name: routeName }, icon, labelKey });

export function navigation(role) {
    const isAdmin = role === 'admin' || role === 'superuser';
    const groups = [
        {
            key: 'main',
            labelKey: 'nav.main',
            items: [
                item('dashboard', 'Dashboard', House, 'nav.dashboard'),
                item('tasks', 'TaskList', SquareCheckBig, 'nav.tasks'),
                item('calendar', 'Calendar', CalendarDays, 'nav.calendar'),
                item('chat', 'Chat', MessagesSquare, 'nav.chat'),
                item('documents', 'DocumentList', FolderOpen, 'nav.documents'),
                item('notes', 'NoteLists', NotebookPen, 'nav.notes'),
                item('templates', 'TemplateLists', Copy, 'nav.templates'),
            ],
        },
        {
            key: 'school',
            labelKey: 'nav.school',
            items: [
                ...(role === 'teacher' || isAdmin ? [item('classes', 'ClassList', UsersRound, 'nav.classes')] : []),
                item('schedules', 'Schedules', Clock3, 'nav.schedules'),
                ...(role === 'student' ? [item('grades', 'Grades', GraduationCap, 'nav.grades')] : []),
            ],
        },
    ];
    if (isAdmin) {
        groups.push({
            key: 'admin',
            labelKey: 'nav.admin',
            items: [
                item('users', 'AdminUsers', Settings, 'nav.users'),
                item('audit', 'AuditLog', ScrollText, 'nav.audit'),
                item('subjects', 'SubjectList', BookOpen, 'nav.subjects'),
                item('rooms', 'RoomList', DoorOpen, 'nav.rooms'),
                item('departments', 'DepartmentList', Building2, 'nav.departments'),
            ],
        });
    }
    return groups;
}

/** The four main areas in the phone bottom bar; the rest is behind "Mehr". */
export const PHONE_TABS = ['dashboard', 'tasks', 'calendar', 'chat'];
