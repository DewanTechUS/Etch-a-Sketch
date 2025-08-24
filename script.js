(() => {
  // === DOM Elements ===
  const board = document.getElementById('board');         // The drawing board container
  const newBtn = document.getElementById('newGridBtn');   // Button to create a new grid
  const randomToggle = document.getElementById('randomMode'); // Checkbox: random color mode
  const darkenToggle = document.getElementById('darkenMode'); // Checkbox: darken mode
  const statusEl = document.getElementById('status');     // Displays current grid size

  // === Constants & State ===
  const MAX = 100;             // Maximum grid size (100x100)
  let randomMode = false;      // Flag for random color mode
  let darkenMode = false;      // Flag for darken mode

  // === Function: Create Grid ===
  function createGrid(n = 16) {
    // Update CSS variable for number of cells
    board.style.setProperty('--cells-per-side', n);

    // Clear any existing cells
    board.innerHTML = '';

    // Create new cells
    const frag = document.createDocumentFragment();
    const total = n * n;
    for (let i = 0; i < total; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      frag.appendChild(cell);
    }
    board.appendChild(frag);

    // Update status text
    statusEl.textContent = n + ' × ' + n;
  }

  // === Function: Clamp values to a range ===
  function clamp(n, min, max) { 
    return Math.max(min, Math.min(max, n)); 
  }

  // === Function: Paint a cell based on mode ===
  function paintCell(cell) {
    // --- If darken mode is OFF ---
    if (!darkenMode) {
      if (randomMode) {
        // Random HSL color each time
        const h = (Math.random() * 360) | 0;
        cell.style.backgroundColor = `hsl(${h} 100% 50%)`;
      } else {
        // Default: paint black
        cell.style.backgroundColor = `hsl(0 0% 0%)`;
      }
      // Reset darken data if previously set
      cell.removeAttribute('data-h'); 
      cell.removeAttribute('data-s'); 
      cell.removeAttribute('data-l'); 
      cell.removeAttribute('data-dark');
      return;
    }

    // --- If darken mode is ON ---
    // Initialize data attributes on first hover
    if (!cell.dataset.h) {
      if (randomMode) {
        // Start with a random bright color
        cell.dataset.h = String((Math.random() * 360) | 0);
        cell.dataset.s = '100';
        cell.dataset.l = '60';
      } else {
        // Start with white, darken gradually to black
        cell.dataset.h = '0';
        cell.dataset.s = '0';
        cell.dataset.l = '100';
      }
      cell.dataset.dark = '0'; // interaction counter
    }

    // Retrieve base HSL values
    const h = parseInt(cell.dataset.h, 10);
    const s = parseInt(cell.dataset.s, 10);
    const lBase = parseInt(cell.dataset.l, 10);
    let dark = parseInt(cell.dataset.dark, 10);

    // Increase darkening level (max 10 steps)
    dark = clamp(dark + 1, 0, 10);
    cell.dataset.dark = String(dark);

    // Reduce lightness by 10% each pass
    const l = clamp(Math.round(lBase * (1 - dark * 0.1)), 0, 100);

    // Apply new color
    cell.style.backgroundColor = `hsl(${h} ${s}% ${l}%)`;
  }

  // === Event: Draw on hover ===
  board.addEventListener('mouseover', (e) => {
    const cell = e.target;
    if (cell && cell.classList.contains('cell')) {
      paintCell(cell);
    }
  });

  // === Event: New Grid button ===
  newBtn.addEventListener('click', () => {
    const input = prompt('How many squares per side? (1–100)', '16');
    if (input === null) return;  // Cancel pressed

    const n = parseInt(input, 10);
    if (Number.isNaN(n) || n < 1 || n > MAX) {
      alert('Enter a whole number between 1 and 100.');
      return;
    }
    createGrid(n); // Rebuild grid with new size
  });

  // === Event: Toggle random mode ===
  randomToggle.addEventListener('change', (e) => { 
    randomMode = e.target.checked; 
  });

  // === Event: Toggle darken mode ===
  darkenToggle.addEventListener('change', (e) => { 
    darkenMode = e.target.checked; 
  });

  // === Initialize with default 16x16 grid ===
  createGrid(16);

  // Helpful console log
  console.log('✅ Script loaded. Use the New Grid button to resize. Commit early & often!');
})();
