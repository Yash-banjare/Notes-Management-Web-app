// Example Data
const exampleNotes = [
    { id: 1, title: "Shopping List", content: "- Milk\n- Eggs\n- Bread\n- Coffee beans", tag: "Personal", color: "pink", createdAt: new Date(Date.now() - 840000).toISOString() },
    { id: 2, title: "Meeting Ideas", content: "1. Discuss Q1 goals\n2. Review budget\n3. Team building event ideas", tag: "Work", color: "blue", createdAt: new Date(Date.now() - 840000).toISOString() },
    { id: 3, title: "Welcome to Notes", content: "This is your first note. You can edit or delete it. Try creating a new note to get started!", tag: "Ideas", color: "amber", createdAt: new Date(Date.now() - 840000).toISOString() }
];

let notes = JSON.parse(localStorage.getItem('premium_notes_v6')) || exampleNotes;
let editId = null;
let selectedTag = "Work";
let selectedColor = "blue";
let currentFilter = "all";

const colorMap = { blue: "bg-blue-500", pink: "bg-pink-500", amber: "bg-amber-500" };

// RENDER FUNCTION
const renderNotes = () => {
    const grid = document.getElementById('notesGrid');
    const searchVal = document.getElementById('searchInput').value.toLowerCase();
    grid.innerHTML = '';

    const filtered = notes.filter(n => {
        const matchesTag = currentFilter === "all" || n.tag === currentFilter;
        const matchesSearch = n.title.toLowerCase().includes(searchVal) || n.content.toLowerCase().includes(searchVal);
        return matchesTag && matchesSearch;
    });

    filtered.forEach(note => {
        const card = document.createElement('div');
        card.className = "note-card p-10 rounded-[2.5rem] border border-white/50 shadow-sm hover:shadow-xl transition-all group flex flex-col min-h-[320px] cursor-pointer";
        card.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div class="flex items-center gap-2">
                    <div class="w-2.5 h-2.5 rounded-full ${colorMap[note.color]}"></div>
                    <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">${note.tag}</span>
                </div>
                <div class="flex gap-3 opacity-0 group-hover:opacity-100 transition-all">
                    <button onclick="event.stopPropagation(); openEditModal(${note.id})" class="text-gray-300 hover:text-black"><i class="fas fa-edit"></i></button>
                    <button onclick="event.stopPropagation(); deleteNote(${note.id})" class="text-gray-300 hover:text-red-500"><i class="fas fa-trash"></i></button>
                </div>
            </div>
            <h3 class="text-2xl font-bold text-slate-900 mb-1 text-left tracking-tight">${note.title}</h3>
            <p class="text-gray-400 text-[11px] font-black mb-6 text-left">14 MINUTES AGO</p>
            <div class="text-slate-500 text-[17px] font-medium flex-grow text-left whitespace-pre-wrap leading-relaxed">${note.content}</div>
        `;
        card.onclick = () => openEditModal(note.id);
        grid.appendChild(card);
    });
};

// FILTER LOGIC
document.getElementById('categoryFilters').addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
        // Update UI state
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active', 'text-black', 'border-b-2', 'border-black'));
        e.target.classList.add('active', 'text-black', 'border-b-2', 'border-black');
        
        // Update data state and re-render
        currentFilter = e.target.getAttribute('data-filter');
        renderNotes();
    }
});

// CRUD ACTIONS
const saveNote = () => {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    if (!content) return alert("Content is required");

    const noteData = { title: title || "Untitled", content, tag: selectedTag, color: selectedColor, createdAt: new Date().toISOString() };
    if (editId) notes = notes.map(n => n.id === editId ? { ...noteData, id: editId } : n);
    else notes.unshift({ ...noteData, id: Date.now() });

    localStorage.setItem('premium_notes_v6', JSON.stringify(notes));
    closeModal();
    renderNotes();
};

const openEditModal = (id) => {
    const n = notes.find(x => x.id === id);
    editId = id;
    document.getElementById('noteTitle').value = n.title;
    document.getElementById('noteContent').value = n.content;
    selectedTag = n.tag;
    selectedColor = n.color;
    document.querySelectorAll('.tag-pill').forEach(p => p.classList.toggle('active', p.dataset.tag === selectedTag));
    document.getElementById('noteModal').classList.replace('hidden', 'flex');
};

const closeModal = () => {
    document.getElementById('noteModal').classList.replace('flex', 'hidden');
    editId = null;
};

// INITIALIZATION
document.getElementById('saveNoteBtn').addEventListener('click', saveNote);
document.getElementById('openModalBtn').addEventListener('click', () => {
    document.getElementById('modalTitle').innerText = "New Note";
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    document.getElementById('noteModal').classList.replace('hidden', 'flex');
});
document.getElementById('searchInput').addEventListener('input', renderNotes);
document.getElementById('tagSelector').addEventListener('click', (e) => {
    if (e.target.classList.contains('tag-pill')) {
        document.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        selectedTag = e.target.dataset.tag;
        selectedColor = e.target.dataset.color;
    }
});

renderNotes();