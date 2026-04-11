let canvas = document.getElementById('coloring-canvas');
let ctx = canvas.getContext('2d');
let selectedColor = 'black';
let isPainting = false;
let image = new Image();
let isErasing = false;
let brushSize = 5;
let eraserSize = 20;

// 允許用戶上傳圖片
document.getElementById('image-upload').addEventListener('change', function(event) {
    let reader = new FileReader();
    
    reader.onload = function(e) {
        image.src = e.target.result;
        image.onload = function() {
            // 設置畫布大小為圖片原始大小
            canvas.width = image.width;
            canvas.height = image.height;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0, image.width, image.height);
        };
    };
    
    reader.readAsDataURL(event.target.files[0]);
});

// 選擇顏色或橡皮擦
function selectColor(color) {
    if (color === 'eraser') {
        isErasing = true;
    } else {
        isErasing = false;
        selectedColor = color;
    }
}

// 設置筆刷大小
function setBrushSize(size) {
    brushSize = size;
}

// 設置橡皮擦大小
function setEraserSize(size) {
    eraserSize = size;
}

// 鼠標事件
canvas.addEventListener('mousedown', startPainting);
canvas.addEventListener('mouseup', stopPainting);
canvas.addEventListener('mousemove', paint);

// 開始繪畫
function startPainting(event) {
    isPainting = true;
    paint(event);
}

// 停止繪畫
function stopPainting() {
    isPainting = false;
    ctx.beginPath();
}

// 在畫布上繪畫或擦除
function paint(event) {
    if (!isPainting) return;

    ctx.lineCap = 'round';

    // 獲取鼠標在畫布上的位置
    let rect = canvas.getBoundingClientRect();
    let x = event.clientX - rect.left;
    let y = event.clientY - rect.top;

    if (isErasing) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(255,255,255,1)';
        ctx.lineWidth = eraserSize;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = selectedColor;
        ctx.lineWidth = brushSize;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

// 添加橡皮擦按鈕
let eraserButton = document.createElement('div');
eraserButton.className = 'color-button';
eraserButton.style.backgroundColor = 'white';
eraserButton.style.border = '2px solid black';
eraserButton.innerHTML = '橡皮擦';
eraserButton.onclick = function() { selectColor('eraser'); };
document.querySelector('.color-picker').appendChild(eraserButton);

// 添加筆刷大小控制
let brushSizeControl = document.createElement('input');
brushSizeControl.type = 'range';
brushSizeControl.min = '1';
brushSizeControl.max = '20';
brushSizeControl.value = brushSize;
brushSizeControl.onchange = function() { setBrushSize(this.value); };
document.body.appendChild(document.createElement('br'));
document.body.appendChild(document.createTextNode('筆刷大小：'));
document.body.appendChild(brushSizeControl);

// 添加橡皮擦大小控制
let eraserSizeControl = document.createElement('input');
eraserSizeControl.type = 'range';
eraserSizeControl.min = '5';
eraserSizeControl.max = '50';
eraserSizeControl.value = eraserSize;
eraserSizeControl.onchange = function() { setEraserSize(this.value); };
document.body.appendChild(document.createElement('br'));
document.body.appendChild(document.createTextNode('橡皮擦大小：'));
document.body.appendChild(eraserSizeControl);