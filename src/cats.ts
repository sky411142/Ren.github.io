import photo from './assets/cats/window.webp';
import mask from './assets/cats/window-mask.png';

// 加新貓：放一張照片、一張遮罩（貓是白色），再填關節位置。
// 座標以 size 為準，也就是原始照片的像素。
export interface Cat {
  id: string;
  size: [number, number];
  photo: string;
  mask: string;
  focus: number;                              // 直式螢幕要露出的照片寬度，從左邊算起
  head: [number, number, number, number];     // 中心 x, y, 半徑 x, y
  eye: [number, number, number, number];
  ear: [number, number, number];              // 中心 x, y, 半徑
  tail: [number, number, number];
  paw: [number, number, number];
}

export const cats: Cat[] = [
  {
    id: 'cat0',
    size: [2016, 1512],
    photo: photo.src,
    mask: mask.src,
    focus: 1130,
    head: [235, 700, 250, 215],
    eye: [358, 722, 27, 19],
    ear: [195, 665, 85],
    tail: [1010, 1010, 150],
    paw: [245, 1180, 115],
  },
];
