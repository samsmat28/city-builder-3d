import * as THREE from 'three';
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9e3ff);
const camera = new THREE.PerspectiveCamera(
55,
window.innerWidth / window.innerHeight,
0.1,
100
);
camera.position.set(12, 14, 16);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x607050, 2));
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(8, 15, 10);
scene.add(sunlight);
const grass = new THREE.Mesh(
new THREE.PlaneGeometry(24, 24),
new THREE.MeshStandardMaterial({ color: 0x79c96b })
);
grass.rotation.x = -Math.PI / 2;
grass.position.y = -0.12;
scene.add(grass);
const grid = new THREE.GridHelper(24, 12, 0x6d9d59, 0x91bd7c);
grid.position.y = -0.1;
scene.add(grid);
const plots = [];
for (let x = -9; x <= 9; x += 3) {
for (let z = -9; z <= 9; z += 3) {
const plot = new THREE.Mesh(
new THREE.BoxGeometry(2.4, 0.18, 2.4),
new THREE.MeshStandardMaterial({ color: 0xe7e2d2 })
);
plot.position.set(x, 0, z);
plot.userData.occupied = false;
scene.add(plot);
plots.push(plot);
}
}
let selectedBuilding = 'house';
const houseButton = document.querySelector('#houseButton');
const towerButton = document.querySelector('#towerButton');
const status = document.querySelector('#status');
function chooseBuilding(type) {
selectedBuilding = type;
houseButton.classList.toggle('selected', type === 'house');
towerButton.classList.toggle('selected', type === 'tower');
status.textContent = Выбрано: ${type === 'house' ? 'дом' : 'башня'};
}
houseButton.addEventListener('click', () => chooseBuilding('house'));
towerButton.addEventListener('click', () => chooseBuilding('tower'));
chooseBuilding('house');
function addHouse(x, z) {
const house = new THREE.Group();
const walls = new THREE.Mesh(
new THREE.BoxGeometry(1.25, 1, 1.25),
new THREE.MeshStandardMaterial({ color: 0xe8a34b })
);
walls.position.y = 0.68;
house.add(walls);
const roof = new THREE.Mesh(
new THREE.ConeGeometry(0.95, 0.85, 4),
new THREE.MeshStandardMaterial({ color: 0xb94a3f })
);
roof.position.y = 1.58;
roof.rotation.y = Math.PI / 4;
house.add(roof);
house.position.set(x, 0, z);
scene.add(house);
}
function addTower(x, z) {
const tower = new THREE.Group();
const body = new THREE.Mesh(
new THREE.BoxGeometry(1.15, 3.2, 1.15),
new THREE.MeshStandardMaterial({ color: 0x5d80cf })
);
body.position.y = 1.78;
tower.add(body);
tower.position.set(x, 0, z);
scene.add(tower);
}
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', (event) => {
pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
raycaster.setFromCamera(pointer, camera);
const hit = raycaster.intersectObjects(plots)[0];
if (!hit) return;
const plot = hit.object;
if (plot.userData.occupied) {
status.textContent = 'Эта площадка уже занята.';
return;
}
plot.userData.occupied = true;
if (selectedBuilding === 'house') {
addHouse(plot.position.x, plot.position.z);
} else {
addTower(plot.position.x, plot.position.z);
}
status.textContent = 'Построено! Выбери другое здание или площадку.';
});
// Вращение сцены мышью или пальцем.
let dragging = false;
let previousX = 0;
let previousY = 0;
let rotationX = 0;
let rotationY = 0;
renderer.domElement.addEventListener('pointerdown', (event) => {
dragging = true;
previousX = event.clientX;
previousY = event.clientY;
});
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', (event) => {
if (!dragging) return;
rotationY += (event.clientX - previousX) * 0.006;
rotationX += (event.clientY - previousY) * 0.004;
rotationX = Math.max(-0.5, Math.min(0.7, rotationX));
previousX = event.clientX;
previousY = event.clientY;
});
let zoom = 1;
window.addEventListener('wheel', (event) => {
zoom = Math.max(0.65, Math.min(1.8, zoom + event.deltaY * 0.001));
}, { passive: true });
function animate() {
requestAnimationFrame(animate);
const distance = 21 / zoom;
camera.position.set(
Math.sin(rotationY) * distance,
12 + rotationX * 8,
Math.cos(rotationY) * distance
);
camera.lookAt(0, 0, 0);
renderer.render(scene, camera);
}
animate();
window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);
});
