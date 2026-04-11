import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 等待DOM加載完成
document.addEventListener('DOMContentLoaded', () => {
    // 創建場景
    const scene = new THREE.Scene();

    // 創建相機
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    // 創建渲染器
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // 創建長方體
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    // 創建紋理加載器
    const loader = new THREE.TextureLoader();
    
    // 創建六個面的材質
    const colors = ['#FF6B6B', '#4ECDC4', '#FFA500', '#FFA07A', '#98D8C8', '#F7DC6F'];
    const materials = [1, 2, 3, 4, 5, 6].map((number, index) => {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const context = canvas.getContext('2d');
        context.fillStyle = colors[index];
        context.fillRect(0, 0, 128, 128);
        context.font = 'bold 64px Arial';
        context.fillStyle = '#333333';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(number.toString(), 64, 64);
        // 添加外匡
        context.strokeStyle = '#000000';
        context.lineWidth = 5;
        context.strokeRect(0, 0, 128, 128);
        return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) });
    });

    const cube = new THREE.Mesh(geometry, materials);
    scene.add(cube);

    // 添加邊緣線條
    const edges = new THREE.EdgesGeometry(geometry);
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const lineSegments = new THREE.LineSegments(edges, lineMaterial);
    cube.add(lineSegments);

    // 創建軌道控制器
    const controls = new OrbitControls(camera, renderer.domElement);

    // 添加一個變量來控制動畫
    let isAnimating = true;

    // 動畫循環
    function animate() {
        requestAnimationFrame(animate);
        if (isAnimating) {
            cube.rotation.x += 0.00; // 將 0.01 改為 0.002
            cube.rotation.y += 0.00; // 將 0.01 改為 0.002
        }
        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    // 添加停止按鈕的事件監聽器
    const stopButton = document.getElementById('stopButton');
    stopButton.addEventListener('click', () => {
        isAnimating = !isAnimating;
        stopButton.textContent = isAnimating ? '停止' : '開始';
    });
});