document.addEventListener('DOMContentLoaded', function() {
  const body = document.body;

  const container = document.createElement('div');
  container.className = 'container';

  const pianoTitle = document.createElement('h1');
  pianoTitle.className = 'piano-title';
  pianoTitle.textContent = 'Virtual Piano';
  container.appendChild(pianoTitle);

  const piano = document.createElement('div');
  piano.className = 'piano';

  const controls = document.createElement('div');
  controls.className = 'controls';

  const sequenceInput = document.createElement('input');
  sequenceInput.type = 'text';
  sequenceInput.className = 'sequence-input';
  sequenceInput.placeholder = 'Enter sequence...';

  const playBtn = document.createElement('button');
  playBtn.className = 'play-btn';
  playBtn.textContent = 'Play Sequence';

  controls.appendChild(sequenceInput);
  controls.appendChild(playBtn);

  const instructions = document.createElement('div');
  instructions.className = 'instructions';
  instructions.textContent = 'Click keys or press A,S,D,F,G,H,J to play. Click edit buttons to change key bindings.';

  container.appendChild(piano);
  container.appendChild(controls);
  container.appendChild(instructions);
  body.appendChild(container);

  const notes = [
      { key: 'A', sound: 'piano-c4.wav', label: 'C4' },
      { key: 'S', sound: 'piano-d4.wav', label: 'D4' },
      { key: 'D', sound: 'piano-e4.wav', label: 'E4' },
      { key: 'F', sound: 'piano-f4.wav', label: 'F4' },
      { key: 'G', sound: 'piano-g4.wav', label: 'G4' },
      { key: 'H', sound: 'piano-a4.wav', label: 'A4' },
      { key: 'J', sound: 'piano-b4.wav', label: 'B4' }
  ];

  const audioElements = {};
  const keyElements = {};
  let isPlayingSequence = false;
  let currentEditElement = null;

  notes.forEach(note => {
      const audio = new Audio();
      audio.src = `sounds/${note.sound}`;
      audioElements[note.key] = audio;

      const keyElement = document.createElement('div');
      keyElement.className = 'key';
      keyElement.dataset.key = note.key;

      const keyLabel = document.createElement('div');
      keyLabel.className = 'key-label';
      keyLabel.textContent = note.key;

      const noteLabel = document.createElement('div');
      noteLabel.className = 'note-label';
      noteLabel.textContent = note.label;

      const editBtn = document.createElement('button');
      editBtn.className = 'edit-btn';
      editBtn.textContent = '✎';
      editBtn.title = 'Change key binding';

      keyElement.appendChild(keyLabel);
      keyElement.appendChild(noteLabel);
      keyElement.appendChild(editBtn);
      piano.appendChild(keyElement);

      keyElements[note.key] = keyElement;

      keyElement.addEventListener('click', function() {
          if (!isPlayingSequence) {
              playSound(note.key);
          }
      });

      keyElement.addEventListener('mousedown', function() {
          if (!isPlayingSequence) {
              keyElement.classList.add('active');
          }
      });

      keyElement.addEventListener('mouseup', function() {
          keyElement.classList.remove('active');
      });

      keyElement.addEventListener('mouseleave', function() {
          keyElement.classList.remove('active');
      });

      editBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          if (!isPlayingSequence) {
              showEditInput(note.key, keyLabel);
          }
      });
  });

  function playSound(key) {
      const audio = audioElements[key];
      if (audio) {
          audio.currentTime = 0;
          audio.play();
      }
  }

  function showEditInput(currentKey, keyLabelElement) {
      if (currentEditElement) {
          currentEditElement.remove();
      }

      const editContainer = document.createElement('div');
      editContainer.className = 'edit-input-container';

      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'edit-input';
      editInput.value = currentKey;
      editInput.maxLength = 1;

      editContainer.appendChild(editInput);
      body.appendChild(editContainer);

      currentEditElement = editContainer;

      editInput.focus();
      editInput.select();

      function handleKeyPress(e) {
          if (e.key === 'Enter') {
              const newKey = editInput.value.toUpperCase();
              if (newKey && /^[A-Z]$/.test(newKey)) {
                  if (newKey !== currentKey && audioElements[newKey]) {
                      alert('This key is already assigned to another note!');
                      return;
                  }

                  if (newKey !== currentKey) {
                      audioElements[newKey] = audioElements[currentKey];
                      delete audioElements[currentKey];

                      keyElements[newKey] = keyElements[currentKey];
                      delete keyElements[currentKey];
                      keyElements[newKey].dataset.key = newKey;

                      keyLabelElement.textContent = newKey;
                  }

                  editContainer.remove();
                  currentEditElement = null;
                  document.removeEventListener('keydown', handleKeyPress);
              }
          } else if (e.key === 'Escape') {
              editContainer.remove();
              currentEditElement = null;
              document.removeEventListener('keydown', handleKeyPress);
          }
      }

      document.addEventListener('keydown', handleKeyPress);
  }

  sequenceInput.addEventListener('input', function(e) {
      let value = e.target.value.toUpperCase();
      value = value.split('').filter(char => {
          return notes.some(note => note.key === char);
      }).join('');

      if (value.length > notes.length * 2) {
          value = value.slice(0, notes.length * 2);
      }

      e.target.value = value;
  });

  sequenceInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
          e.preventDefault();
          if (!isPlayingSequence && sequenceInput.value) {
              playSequence(sequenceInput.value);
          }
      }
  });

  playBtn.addEventListener('click', function() {
      if (!isPlayingSequence && sequenceInput.value) {
          playSequence(sequenceInput.value);
      }
  });

  async function playSequence(sequence) {
      isPlayingSequence = true;
      sequenceInput.disabled = true;
      playBtn.disabled = true;

      const keys = sequence.toUpperCase().split('');

      for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          const keyElement = keyElements[key];

          if (keyElement && audioElements[key]) {
              keyElement.classList.add('active');
              playSound(key);

              await new Promise(resolve => {
                  setTimeout(() => {
                      keyElement.classList.remove('active');
                      resolve();
                  }, 500);
              });
          } else {
              await new Promise(resolve => setTimeout(resolve, 300));
          }
      }

      isPlayingSequence = false;
      sequenceInput.disabled = false;
      playBtn.disabled = false;
  }

  document.addEventListener('keydown', function(e) {
      if (document.activeElement === sequenceInput || isPlayingSequence || currentEditElement) return;

      const key = e.key.toUpperCase();
      if (audioElements[key]) {
          e.preventDefault();
          playSound(key);
          keyElements[key].classList.add('active');
      }
  });

  document.addEventListener('keyup', function(e) {
      const key = e.key.toUpperCase();
      if (keyElements[key]) {
          keyElements[key].classList.remove('active');
      }
  });
});