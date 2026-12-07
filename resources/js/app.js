
import Alpine from 'alpinejs';
import DataTable from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.css';

window.Alpine = Alpine;

Alpine.start();

document.addEventListener('DOMContentLoaded', () => {
    const tableElement = document.querySelector('#roles-table');

    if (!tableElement) {
        return;
    }

    const dataTable = new DataTable(tableElement, {
        processing: true,
        serverSide: true,
        ajax: tableElement.dataset.ajaxUrl,

        columns: [
            {
                data: 'name',
                name: 'name',
                defaultContent: '',
            },
            {
                data: 'users_count',
                name: 'users_count',
                searchable: false,
            },
            {
                data: 'permissions',
                name: 'permissions',
                searchable: false,
                orderable: false,
                defaultContent: '',
            },
            {
                data: 'actions',
                name: 'actions',
                searchable: false,
                orderable: false,
                defaultContent: '',
            },
        ],

        order: [[0, 'asc']],
        pageLength: 10,
        lengthMenu: [10, 25, 50, 100],

        language: {
            search: 'Search roles:',
            processing: 'Loading roles...',
            emptyTable: 'No roles found.',
            zeroRecords: 'No matching roles found.',
            lengthMenu: 'Show _MENU_ roles',
            info: 'Showing _START_ to _END_ of _TOTAL_ roles',
            infoEmpty: 'No roles available',
            infoFiltered: '(filtered from _MAX_ total roles)',
        },
    });

    const dialog = document.getElementById('role-dialog');
    const form = document.getElementById('role-form');
    const nameInput = document.getElementById('role-name');
    const methodInput = document.getElementById('role-form-method');
    const title = document.getElementById('role-dialog-title');
    const saveButton = document.getElementById('save-role-button');

    const permissionCheckboxes = () => {
        return document.querySelectorAll('[data-permission-checkbox]');
    };

    // Open create dialog
    const openCreateDialog = () => {
        form.reset();

        form.action = form.dataset.createUrl;

        methodInput.disabled = true;
        methodInput.value = 'POST';

        title.textContent = 'Create Role';
        saveButton.textContent = 'Create Role';

        permissionCheckboxes().forEach((checkbox) => {
            checkbox.checked = false;
        });

        dialog.showModal();
        nameInput.focus();
    };

    // Open edit dialog
    const openEditDialog = (button) => {
        form.reset();

        const roleId = button.dataset.roleId;
        const roleName = button.dataset.roleName;

        const permissionIds = (button.dataset.permissions || '')
            .split(',')
            .filter(Boolean);

        form.action = `${form.dataset.updateUrl}/${roleId}`;

        methodInput.disabled = false;
        methodInput.value = 'PUT';

        title.textContent = `Edit ${roleName}`;
        saveButton.textContent = 'Save Changes';

        nameInput.value = roleName;

        permissionCheckboxes().forEach((checkbox) => {
            checkbox.checked = permissionIds.includes(checkbox.value);
        });

        dialog.showModal();
        nameInput.focus();
    };

    // Create role button
    document.getElementById('create-role-button')
        ?.addEventListener('click', openCreateDialog);

    // Close dialog buttons
    document.getElementById('close-role-dialog')
        ?.addEventListener('click', () => dialog.close());

    document.getElementById('cancel-role-dialog')
        ?.addEventListener('click', () => dialog.close());

    // Edit buttons (including dynamically loaded DataTable rows)
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-edit-role]');

        if (button) {
            openEditDialog(button);
        }
    });

    // Prevent repeated form submissions
    form.addEventListener('submit', () => {
        saveButton.disabled = true;
        saveButton.textContent = 'Saving...';
    });
});
