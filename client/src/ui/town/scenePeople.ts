import { appearanceFromSeed, characterSprite, type Appearance, type Dir, type Pose } from '../../art';

// Vignettes share the Office rig and frame cache, without creating sessions.
function outfit(seed: number, top: string, accessory: Appearance['accessory']): Appearance {
  return {
    ...appearanceFromSeed(seed), top, topAccent: '#fff2c6', topStyle: 'jacket',
    accessory, accessoryColor: top, bottomStyle: 'pants', bottom: '#253251',
  };
}

const cast = {
  medic: outfit(31, '#eaf2f8', 'cap'),
  climber: outfit(82, '#ff8728', 'beanie'),
  swimmer: outfit(7, '#17beba', 'cap'),
  patrol: outfit(68, '#315ea0', 'cap'),
  runner: outfit(23, '#635488', 'sunglasses'),
};

export function scenePerson(c: CanvasRenderingContext2D, role: keyof typeof cast, pose: Pose, dir: Dir, t: number) {
  const sprite = characterSprite({
    appearance: cast[role], pose, dir,
    frame: Math.floor(t * (pose === 'run' ? 24 : pose === 'walk' ? 18 : 3)),
  });
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(sprite.canvas, -sprite.ax, -sprite.ay);
  if (role === 'medic') {
    c.fillStyle = '#d63642';
    c.fillRect(-2, -13, 5, 1);
    c.fillRect(0, -15, 1, 5);
  } else if (role === 'patrol') {
    c.fillStyle = '#ffcb59';
    c.fillRect(1, -14, 3, 3);
  }
  c.restore();
}
