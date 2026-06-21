const STORAGE_KEY = 'questions';
let questions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function escapeHTML(str = ''){
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function debounce(fn, wait = 250){
	let t;
	return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

document.addEventListener('DOMContentLoaded', () => {
	const els = {
		subject: document.getElementById('subject'),
		difficulty: document.getElementById('difficulty'),
		question: document.getElementById('question'),
		optionA: document.getElementById('optionA'),
		optionB: document.getElementById('optionB'),
		optionC: document.getElementById('optionC'),
		optionD: document.getElementById('optionD'),
		answer: document.getElementById('answer'),
	    addBtn: document.getElementById('addBtn'),
	    cancelBtn: document.getElementById('cancelBtn'),
		exportBtn: document.getElementById('exportBtn'),
		search: document.getElementById('search'),
		table: document.getElementById('questionTable'),
	    csvInput: document.getElementById('csvInput'),
	    importBtn: document.getElementById('importBtn'),
	    downloadSample: document.getElementById('downloadSample'),
		// modal elements
		editModal: document.getElementById('editModal'),
		m_subject: document.getElementById('modal_subject'),
		m_difficulty: document.getElementById('modal_difficulty'),
		m_question: document.getElementById('modal_question'),
		m_optionA: document.getElementById('modal_optionA'),
		m_optionB: document.getElementById('modal_optionB'),
		m_optionC: document.getElementById('modal_optionC'),
		m_optionD: document.getElementById('modal_optionD'),
		m_answer: document.getElementById('modal_answer'),
		modalSaveBtn: document.getElementById('modalSaveBtn'),
		modalCancelBtn: document.getElementById('modalCancelBtn'),
		total: document.getElementById('totalQuestions'),
		math: document.getElementById('mathCount'),
		gk: document.getElementById('gkCount'),
		english: document.getElementById('englishCount')
	};

	  let editIndex = -1;

	  function showToast(msg, timeout = 3000){
	    const container = document.getElementById('toast');
	    if(!container) return alert(msg);
	    const el = document.createElement('div');
	    el.className = 'item';
	    el.textContent = msg;
	    container.appendChild(el);
	    setTimeout(() => { el.remove(); }, timeout);
	  }

	  function saveData(){
		localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
	}

	function clearForm(){
		els.subject.value = '';
		els.difficulty.value = '';
		els.question.value = '';
		els.optionA.value = '';
		els.optionB.value = '';
		els.optionC.value = '';
		els.optionD.value = '';
		els.answer.value = '';
	}

	function computeCounts(){
		const counts = { total: 0, Math: 0, GK: 0, English: 0 };
		questions.forEach(q => {
			counts.total++;
			if(q.subject && counts.hasOwnProperty(q.subject)) counts[q.subject]++;
		});
		els.total.textContent = counts.total;
		els.math.textContent = counts.Math || 0;
		els.gk.textContent = counts.GK || 0;
		els.english.textContent = counts.English || 0;
	}

	function render(filter = ''){
		const list = questions.map((q, idx) => ({ q, idx }));
		const query = String(filter || '').toLowerCase();
		const filtered = query ? list.filter(item => {
			const s = `${item.q.subject} ${item.q.difficulty} ${item.q.question} ${item.q.optionA} ${item.q.optionB} ${item.q.optionC} ${item.q.optionD} ${item.q.answer}`.toLowerCase();
			return s.includes(query);
		}) : list;

		const rows = filtered.map(({ q, idx }) => `
			<tr data-index="${idx}">
				<td>${escapeHTML(q.subject)}</td>
				<td>${escapeHTML(q.difficulty)}</td>
				<td>${escapeHTML(q.question)}</td>
				<td>${escapeHTML(q.answer)}</td>
				<td class="actions">
					<button class="editBtn" data-index="${idx}">Edit</button>
					<button class="deleteBtn" data-index="${idx}">Delete</button>
				</td>
			</tr>
		`).join('');

		els.table.innerHTML = rows;
		computeCounts();
	}

	function addQuestion(){
		const subject = els.subject.value.trim();
		const difficulty = els.difficulty.value.trim();
		const questionText = els.question.value.trim();
		const optionA = els.optionA.value.trim();
		const optionB = els.optionB.value.trim();
		const optionC = els.optionC.value.trim();
		const optionD = els.optionD.value.trim();
		const answer = els.answer.value.trim();

		    if(!subject || !difficulty || !questionText || !answer){
		      showToast('Please fill Subject, Difficulty, Question and Correct Answer.');
		      return;
		    }

		    if(editIndex >= 0){
		      questions[editIndex] = { subject, difficulty, question: questionText, optionA, optionB, optionC, optionD, answer };
		      editIndex = -1;
		      els.addBtn.textContent = 'Add Question';
		      if(els.cancelBtn) els.cancelBtn.style.display = 'none';
		      showToast('Question updated');
		    } else {
		      questions.push({ subject, difficulty, question: questionText, optionA, optionB, optionC, optionD, answer });
		      showToast('Question added');
		    }

		    saveData();
		    render(els.search.value);
		    clearForm();
	}

		  function startEdit(index){
		    // open modal for editing
		    const q = questions[index];
		    if(!q) return;
		    editIndex = index;
		    els.m_subject.value = q.subject || '';
		    els.m_difficulty.value = q.difficulty || '';
		    els.m_question.value = q.question || '';
		    els.m_optionA.value = q.optionA || '';
		    els.m_optionB.value = q.optionB || '';
		    els.m_optionC.value = q.optionC || '';
		    els.m_optionD.value = q.optionD || '';
		    els.m_answer.value = q.answer || '';
		    // show modal
		    if(els.editModal) els.editModal.classList.remove('hidden');
		    els.m_question.focus();
		    document.body.style.overflow = 'hidden';
		  }

		  function closeEditModal(){
		    if(els.editModal) els.editModal.classList.add('hidden');
		    document.body.style.overflow = '';
		    editIndex = -1;
		  }

		  function modalSave(){
		    if(editIndex < 0) return;
		    const subject = els.m_subject.value.trim();
		    const difficulty = els.m_difficulty.value.trim();
		    const questionText = els.m_question.value.trim();
		    const optionA = els.m_optionA.value.trim();
		    const optionB = els.m_optionB.value.trim();
		    const optionC = els.m_optionC.value.trim();
		    const optionD = els.m_optionD.value.trim();
		    const answer = els.m_answer.value.trim();
		    if(!subject || !difficulty || !questionText || !answer){ showToast('Please fill required fields.'); return; }
		    questions[editIndex] = { subject, difficulty, question: questionText, optionA, optionB, optionC, optionD, answer };
		    saveData();
		    render(els.search.value);
		    closeEditModal();
		    showToast('Question updated');
		  }

		  function cancelEdit(){
		    editIndex = -1;
		    els.addBtn.textContent = 'Add Question';
		    if(els.cancelBtn) els.cancelBtn.style.display = 'none';
		    clearForm();
		  }

	  function deleteQuestionAt(index){
	    if(!confirm('Delete Question?')) return;
	    questions.splice(index, 1);
	    saveData();
	    render(els.search.value);
	    showToast('Question deleted');
	  }

	function exportCSV(){
		const header = ['Subject','Difficulty','Question','OptionA','OptionB','OptionC','OptionD','Answer'];
		const rows = questions.map(q => {
			const vals = [q.subject,q.difficulty,q.question,q.optionA,q.optionB,q.optionC,q.optionD,q.answer].map(v => `"${String(v||'').replace(/"/g,'""')}"`);
			return vals.join(',');
		});
		const csv = [header.join(','), ...rows].join('\n');
		const blob = new Blob([csv], { type: 'text/csv' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'question-bank.csv';
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 5000);
	}

	  // Parse CSV text into array of arrays (rows)
	  function parseCSV(text){
	    const rows = [];
	    let cur = '';
	    let row = [];
	    let inQuotes = false;
	    for(let i=0;i<text.length;i++){
	      const ch = text[i];
	      if(ch === '"'){
	        if(inQuotes && i+1 < text.length && text[i+1] === '"'){
	          cur += '"';
	          i++;
	        } else {
	          inQuotes = !inQuotes;
	        }
	      } else if(ch === ',' && !inQuotes){
	        row.push(cur);
	        cur = '';
	      } else if((ch === '\n' || ch === '\r') && !inQuotes){
	        if(ch === '\r' && i+1 < text.length && text[i+1] === '\n') i++;
	        row.push(cur);
	        cur = '';
	        rows.push(row);
	        row = [];
	      } else {
	        cur += ch;
	      }
	    }
	    // push last
	    if(cur !== '' || row.length){
	      row.push(cur);
	      rows.push(row);
	    }
	    return rows;
	  }

	  function headerIndexMap(headerRow){
	    const map = {};
	    headerRow.forEach((h, i) => {
	      const key = String(h || '').trim().toLowerCase();
	      map[key] = i;
	    });
	    return map;
	  }

	  function importCSV(){
	    const file = els.csvInput.files && els.csvInput.files[0];
	    if(!file){ alert('Please choose a CSV file to import.'); return; }
	    const reader = new FileReader();
	    reader.onload = () => {
	      try{
	        const text = reader.result.replace(/\uFEFF/g, ''); // remove BOM
	        const rows = parseCSV(text).filter(r => r.length && r.some(cell => String(cell).trim() !== ''));
	        if(rows.length === 0){ alert('CSV is empty or invalid.'); return; }
	        const header = rows.shift().map(h => String(h||'').trim());
	        const map = headerIndexMap(header);

	        const normalize = (keys) => {
	          const k = keys.map(s => String(s||'').trim().toLowerCase());
	          return (names) => {
	            for(const name of names){
	              const idx = k.indexOf(name.toLowerCase());
	              if(idx !== -1) return idx; }
	            return -1;
	          };
	        };

	        const getIndex = headerIndexMap(header);
	        const h = header.map(x => String(x||'').trim().toLowerCase());

	        function idxOf(...candidates){
	          for(const cand of candidates){
	            const i = h.indexOf(cand.toLowerCase());
	            if(i !== -1) return i;
	          }
	          return -1;
	        }

	        const sIdx = idxOf('subject','sub','category');
	        const dIdx = idxOf('difficulty','level');
	        const qIdx = idxOf('question','q');
	        const aIdx = idxOf('optiona','option a','a');
	        const bIdx = idxOf('optionb','option b','b');
	        const cIdx = idxOf('optionc','option c','c');
	        const dOptIdx = idxOf('optiond','option d','d');
	        const ansIdx = idxOf('answer','correct answer');

	        const toAdd = [];
	        rows.forEach(r => {
	          const obj = {
	            subject: sIdx >= 0 ? String(r[sIdx]||'').trim() : '',
	            difficulty: dIdx >= 0 ? String(r[dIdx]||'').trim() : '',
	            question: qIdx >= 0 ? String(r[qIdx]||'').trim() : '',
	            optionA: aIdx >= 0 ? String(r[aIdx]||'').trim() : '',
	            optionB: bIdx >= 0 ? String(r[bIdx]||'').trim() : '',
	            optionC: cIdx >= 0 ? String(r[cIdx]||'').trim() : '',
	            optionD: dOptIdx >= 0 ? String(r[dOptIdx]||'').trim() : '',
	            answer: ansIdx >= 0 ? String(r[ansIdx]||'').trim() : ''
	          };
	          // require at least question text
	          if(obj.question) toAdd.push(obj);
	        });

	        if(toAdd.length === 0){ alert('No valid question rows found in CSV.'); return; }
	        if(!confirm(`Import ${toAdd.length} questions?`)) return;
	        questions = questions.concat(toAdd);
	        saveData();
	        render(els.search.value);
	        alert(`Imported ${toAdd.length} questions.`);
	      }catch(err){
	        console.error(err);
	        alert('Failed to parse CSV: ' + err.message);
	      }
	    };
	    reader.onerror = () => { alert('Failed to read file'); };
	    reader.readAsText(file, 'UTF-8');
	  }

	  // Event bindings
	  els.addBtn.addEventListener('click', addQuestion);
	  if(els.cancelBtn) { els.cancelBtn.style.display = 'none'; els.cancelBtn.addEventListener('click', cancelEdit); }
	  els.exportBtn.addEventListener('click', exportCSV);
	  els.importBtn.addEventListener('click', importCSV);
	  els.search.addEventListener('input', debounce(() => render(els.search.value), 200));
	// Event delegation for delete
	els.table.addEventListener('click', (e) => {
		const editBtn = e.target.closest('.editBtn');
		if(editBtn){ const idx = Number(editBtn.dataset.index); if(!Number.isNaN(idx)) startEdit(idx); return; }
		const delBtn = e.target.closest('.deleteBtn');
		if(delBtn){ const idx = Number(delBtn.dataset.index); if(!Number.isNaN(idx)) deleteQuestionAt(idx); }
	});

	// modal handlers
	if(els.modalSaveBtn) els.modalSaveBtn.addEventListener('click', modalSave);
	if(els.modalCancelBtn) els.modalCancelBtn.addEventListener('click', closeEditModal);
	if(els.editModal){ els.editModal.addEventListener('click', (e) => { if(e.target.classList.contains('modal-backdrop')) closeEditModal(); }); }

	// close modal on ESC
	document.addEventListener('keydown', (e) => { if(e.key === 'Escape' && els.editModal && !els.editModal.classList.contains('hidden')) closeEditModal(); });

	// Initial render
	render();
});
