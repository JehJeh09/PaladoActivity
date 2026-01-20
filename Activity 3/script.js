class StudentManager {
    constructor() {
        this.data = JSON.parse(localStorage.getItem('iscc_final_db')) || [];
        this.editIdx = null;
        this.sortAsc = true;
        
        // UI References
        this.modalEl = new bootstrap.Modal(document.getElementById('modal'));
        this.form = document.getElementById('form');
        // Inputs map
        this.inputs = ['sid', 'fname', 'mi', 'lname', 'dob', 'course', 'year', 'status']
            .reduce((acc, id) => ({...acc, [id]: document.getElementById(id)}), {});
        
        // Set max date to today
        this.inputs.dob.max = new Date().toISOString().split("T")[0];

        this.bindEvents();
        this.render();
    }

    bindEvents() {
        document.getElementById('search').addEventListener('input', () => this.render());
        document.getElementById('filter').addEventListener('change', () => this.render());
    }

    /* --- ACTIONS --- */

    openModal() {
        this.editIdx = null;
        this.form.reset();
        this.form.classList.remove('was-validated');
        document.getElementById('modalTitle').innerText = "Student Registration";
        this.inputs.sid.readOnly = false;
        this.modalEl.show();
    }

    edit(index) {
        this.editIdx = index;
        const s = this.data[index];
        
        // Fill form efficiently
        Object.keys(this.inputs).forEach(key => {
            this.inputs[key].value = s[key] || '';
        });

        document.getElementById('modalTitle').innerText = "Update Student Record";
        this.inputs.sid.readOnly = true;
        this.form.classList.remove('was-validated');
        this.modalEl.show();
    }

    save() {
        if (!this.form.checkValidity()) {
            this.form.classList.add('was-validated');
            return;
        }

        const entry = {
            id: this.inputs.sid.value.trim(),
            fname: this.formatName(this.inputs.fname.value),
            mi: this.inputs.mi.value.toUpperCase().charAt(0),
            lname: this.formatName(this.inputs.lname.value),
            dob: this.inputs.dob.value,
            course: this.inputs.course.value,
            year: this.inputs.year.value,
            status: this.inputs.status.value
        };

        if (this.editIdx === null && this.data.some(s => s.id === entry.id)) {
            alert('Iscc Error: Student ID already exists!');
            return;
        }

        this.editIdx === null ? this.data.push(entry) : this.data[this.editIdx] = entry;
        this.persist();
        this.modalEl.hide();
    }

    remove(index) {
        if (confirm("Are you sure you want to delete this ISCC student record?")) {
            this.data.splice(index, 1);
            this.persist();
        }
    }

    toggleSort() {
        this.sortAsc = !this.sortAsc;
        document.getElementById('sortLabel').innerText = this.sortAsc ? "Sort Names A-Z" : "Sort Names Z-A";
        this.data.sort((a, b) => {
            const valA = a.lname.toLowerCase();
            const valB = b.lname.toLowerCase();
            return this.sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        });
        this.persist();
    }

    /* --- RENDERING --- */

    render() {
        const tbody = document.getElementById('tableBody');
        const search = document.getElementById('search').value.toLowerCase();
        const filter = document.getElementById('filter').value;
        tbody.innerHTML = '';

        const visible = this.data.filter(s => {
            const textMatch = `${s.fname} ${s.lname} ${s.id}`.toLowerCase().includes(search);
            const courseMatch = filter === '' || s.course === filter;
            return textMatch && courseMatch;
        });

        document.getElementById('emptyState').classList.toggle('d-none', visible.length > 0);
        
        visible.forEach(s => {
            const idx = this.data.indexOf(s);
            const mi = s.mi ? `${s.mi}.` : '';
            const date = new Date(s.dob).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const age = new Date().getFullYear() - new Date(s.dob).getFullYear();
            const initials = (s.fname[0] + s.lname[0]).toUpperCase();
            
            // Theme classes
            const statusBadge = s.status === 'Active' ? 'badge-active' : 'badge-dropped';

            const row = `
                <tr>
                    <td class="ps-4">
                        <div class="d-flex align-items-center gap-3">
                            <div class="iscc-avatar shadow-sm">${initials}</div>
                            <div>
                                <div class="fw-bold text-iscc-green">${s.lname}, ${s.fname} ${mi}</div>
                                <small class="text-muted">Age: ${age}</small>
                            </div>
                        </div>
                    </td>
                    <td><span class="student-id-badge">${s.id}</span></td>
                    <td>
                        <div class="d-flex flex-column">
                             <span class="badge badge-course align-self-start mb-1">${s.course}</span>
                             <small class="text-muted fw-bold">Year Level ${s.year}</small>
                        </div>
                    </td>
                    <td>
                        <div class="small fw-bold text-dark"><i class="bi bi-cake2 me-1 text-gold"></i> ${date}</div>
                    </td>
                    <td><span class="badge ${statusBadge} rounded-pill px-3 py-2">${s.status}</span></td>
                    <td class="text-end pe-4">
                        <button class="btn btn-sm btn-action-edit shadow-sm me-1" onclick="app.edit(${idx})">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button class="btn btn-sm btn-action-delete shadow-sm" onclick="app.remove(${idx})">
                            <i class="bi bi-trash3-fill"></i>
                        </button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
        document.getElementById('counter').innerText = `${visible.length} Records Loaded`;
    }

    /* --- UTILS --- */
    persist() {
        localStorage.setItem('iscc_final_db', JSON.stringify(this.data));
        this.render();
    }

    formatName(str) {
        return str.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    }
}

const app = new StudentManager();