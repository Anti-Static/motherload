const sounds = {
  chime1: new Audio("elements/Chime1.mp3"),
  chime2: new Audio("elements/Chime2.mp3"),
  chime4: new Audio("elements/Chime4.mp3")
};

function playSound(name) {
  const sound = sounds[name];
  if (!sound) {
    console.warn(`Sound "${name}" not found.`);
    return;
  }

  sound.currentTime = 0;
  sound.play().catch((err) => console.warn("Audio blocked:", err));
}
