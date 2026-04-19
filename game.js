// ═══════════════════════════════════════════════════════════════
//  3D 五子棋 — game.js
//  依賴：Three.js r128（由 index.html 載入）
// ═══════════════════════════════════════════════════════════════

// ── 常數 ────────────────────────────────────────────────────────
const BOARD = 5;       // 棋盤每軸長度（5×5×5）
const CELL  = 1.7;     // 每格間距（Three.js 單位）
const OFF   = (BOARD - 1) * CELL / 2;  // 置中偏移量

// ── 場景基礎設定 ─────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3e5468);

const camera = new THREE.PerspectiveCamera(
    52, window.innerWidth / window.innerHeight, 0.1, 200
);
camera.position.set(9, 8, 11);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// 光源
scene.add(new THREE.AmbientLight(0x99aabb, 1.8));
const sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
sunLight.position.set(6, 10, 8);
scene.add(sunLight);
const fillLight = new THREE.DirectionalLight(0x4466aa, 0.4);
fillLight.position.set(-5, -2, -4);
scene.add(fillLight);

// ── 旋轉視角（Orbit） ───────────────────────────────────────────
const pivot = new THREE.Group();
scene.add(pivot);

let isDragging = false;
let prevMouse  = { x: 0, y: 0 };
let rotX = 0.35, rotY = 0.5;
pivot.rotation.y = rotY;
pivot.rotation.x = rotX;

renderer.domElement.addEventListener('mousedown', e => {
    isDragging = true;
    prevMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('mouseup',   () => isDragging = false);
window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    rotY += (e.clientX - prevMouse.x) * 0.008;
    rotX += (e.clientY - prevMouse.y) * 0.008;
    rotX = Math.max(-1.4, Math.min(1.4, rotX));
    pivot.rotation.y = rotY;
    pivot.rotation.x = rotX;
    prevMouse = { x: e.clientX, y: e.clientY };
});

// 觸控支援
renderer.domElement.addEventListener('touchstart', e => {
    isDragging = true;
    prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});
window.addEventListener('touchend', () => isDragging = false);
window.addEventListener('touchmove', e => {
    if (!isDragging) return;
    rotY += (e.touches[0].clientX - prevMouse.x) * 0.008;
    rotX += (e.touches[0].clientY - prevMouse.y) * 0.008;
    rotX = Math.max(-1.4, Math.min(1.4, rotX));
    pivot.rotation.y = rotY;
    pivot.rotation.x = rotX;
    prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });

// 滾輪縮放
window.addEventListener('wheel', e => {
    const factor = 1 + e.deltaY * 0.001;
    camera.position.multiplyScalar(Math.max(0.4, Math.min(4, factor)));
}, { passive: true });

// ── 視窗縮放 ────────────────────────────────────────────────────
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ════════════════════════════════════════════════════════════════
//  座標軸標籤
// ════════════════════════════════════════════════════════════════

/**
 * 以 Canvas 文字產生 Three.js Sprite
 * @param {string} text   顯示文字
 * @param {string} color  CSS 顏色字串
 * @param {number} sz     字體大小（px）
 */
function makeSprite(text, color, sz = 38) {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.font = `bold ${sz}px monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 32);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp  = new THREE.Sprite(mat);
    sp.scale.set(0.9, 0.45, 1);
    return sp;
}

/** 建立 X / Y / Z 三軸的數字標籤與軸線 */
function buildAxisLabels() {
    const GAP = 0.6;  // 標籤與棋盤邊緣的間距

    // X 軸（紅色）— 沿 X 方向，標籤貼在底部前方邊緣
    for (let i = 0; i < BOARD; i++) {
        const s = makeSprite(`x${i}`, '#ff8888');
        s.position.set(i * CELL - OFF, -OFF - GAP, -OFF - GAP);
        pivot.add(s);
    }
    const xLabel = makeSprite('X', '#ff5555', 42);
    xLabel.scale.set(0.7, 0.35, 1);
    xLabel.position.set(OFF + 1.1, -OFF - GAP, -OFF - GAP);
    pivot.add(xLabel);

    // Y 軸（綠色）— 沿 Y 方向，標籤貼在左側前方邊緣
    for (let i = 0; i < BOARD; i++) {
        const s = makeSprite(`y${i}`, '#88dd88');
        s.position.set(-OFF - GAP, i * CELL - OFF, -OFF - GAP);
        pivot.add(s);
    }
    const yLabel = makeSprite('Y', '#44cc44', 42);
    yLabel.scale.set(0.7, 0.35, 1);
    yLabel.position.set(-OFF - GAP, OFF + 1.1, -OFF - GAP);
    pivot.add(yLabel);

    // Z 軸（藍色）— 沿 Z 方向，標籤貼在左側底部邊緣
    for (let i = 0; i < BOARD; i++) {
        const s = makeSprite(`z${i}`, '#88aaff');
        s.position.set(-OFF - GAP, -OFF - GAP, i * CELL - OFF);
        pivot.add(s);
    }
    const zLabel = makeSprite('Z', '#5588ff', 42);
    zLabel.scale.set(0.7, 0.35, 1);
    zLabel.position.set(-OFF - GAP, -OFF - GAP, OFF + 1.1);
    pivot.add(zLabel);

    // 彩色軸線
    const axisLen = (BOARD - 1) * CELL + 1.5;
    [
        [new THREE.Vector3(-OFF, 0, 0),  new THREE.Vector3(-OFF + axisLen, 0, 0),  0xff4444],
        [new THREE.Vector3(0, -OFF, 0),  new THREE.Vector3(0, -OFF + axisLen, 0),  0x44cc44],
        [new THREE.Vector3(0, 0, -OFF),  new THREE.Vector3(0, 0, -OFF + axisLen),  0x4488ff],
    ].forEach(([from, to, col]) => {
        const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
        const mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 });
        pivot.add(new THREE.Line(geo, mat));
    });
}

// ════════════════════════════════════════════════════════════════
//  棋盤格線
// ════════════════════════════════════════════════════════════════

const layerGroups = [];   // 每層 Z 的格線群組（用於切片顯示）
const layerPlanes = [];   // 每層 Z 的半透明背景板

/** 建立 5×5×5 格線、交叉點圓點、各層高亮平面 */
function buildGrid() {
    const lineMat  = new THREE.LineBasicMaterial({ color: 0x6688aa, transparent: true, opacity: 0.5 });
    const depthMat = new THREE.LineBasicMaterial({ color: 0x4466aa, transparent: true, opacity: 0.28 });

    // 每一層 Z 的水平格線
    for (let z = 0; z < BOARD; z++) {
        const zp  = z * CELL - OFF;
        const grp = new THREE.Group();
        grp.userData.zLayer = z;

        for (let i = 0; i < BOARD; i++) {
            // 橫線
            let g = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(-OFF,               i * CELL - OFF, zp),
                new THREE.Vector3((BOARD-1)*CELL-OFF, i * CELL - OFF, zp),
            ]);
            grp.add(new THREE.Line(g, lineMat));

            // 縱線
            g = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(i * CELL - OFF, -OFF,               zp),
                new THREE.Vector3(i * CELL - OFF, (BOARD-1)*CELL-OFF, zp),
            ]);
            grp.add(new THREE.Line(g, lineMat));
        }

        pivot.add(grp);
        layerGroups.push(grp);

        // 切片時顯示的淡藍背景板
        const pg    = new THREE.PlaneGeometry((BOARD-1)*CELL + 0.2, (BOARD-1)*CELL + 0.2);
        const pm    = new THREE.MeshBasicMaterial({
            color: 0x88aadd, transparent: true, opacity: 0.07,
            side: THREE.DoubleSide, depthWrite: false
        });
        const plane = new THREE.Mesh(pg, pm);
        plane.position.set(0, 0, zp);
        plane.visible = false;
        pivot.add(plane);
        layerPlanes.push(plane);
    }

    // 深度方向連接線（Z 軸方向）
    for (let x = 0; x < BOARD; x++) {
        for (let y = 0; y < BOARD; y++) {
            const g = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(x*CELL-OFF, y*CELL-OFF, -OFF),
                new THREE.Vector3(x*CELL-OFF, y*CELL-OFF, (BOARD-1)*CELL-OFF),
            ]);
            pivot.add(new THREE.Line(g, depthMat));
        }
    }

    // 交叉點小圓點
    const dotGeo = new THREE.SphereGeometry(0.05, 8, 8);
    for (let x = 0; x < BOARD; x++)
        for (let y = 0; y < BOARD; y++)
            for (let z = 0; z < BOARD; z++) {
                const dot = new THREE.Mesh(
                    dotGeo,
                    new THREE.MeshBasicMaterial({ color: 0x7799bb })
                );
                dot.position.set(x*CELL-OFF, y*CELL-OFF, z*CELL-OFF);
                dot.userData.zLayer = z;
                pivot.add(dot);
            }
}

// ════════════════════════════════════════════════════════════════
//  Z 軸切片（平面篩選）
// ════════════════════════════════════════════════════════════════

let activeLayer = 'all';  // 'all' 或 0–4 的數字

/**
 * 切換顯示的 Z 層
 * @param {string|number} layer  'all' 或 0–4
 */
function setLayer(layer) {
    activeLayer = layer;

    // 更新按鈕狀態
    document.querySelectorAll('.layer-btn').forEach(btn =>
        btn.classList.toggle('active', btn.dataset.layer === String(layer))
    );

    // 格線群組
    layerGroups.forEach((g, i) => { g.visible = layer === 'all' || i === layer; });

    // 高亮平面
    layerPlanes.forEach((p, i) => { p.visible = layer !== 'all' && i === layer; });

    // 交叉點圓點（非棋子）
    pivot.children.forEach(obj => {
        if (obj.userData.zLayer !== undefined && !obj.userData.isPiece) {
            obj.visible = layer === 'all' || obj.userData.zLayer === layer;
        }
    });

    // 棋子
    piecesGroup.children.forEach(piece => {
        piece.visible = layer === 'all' || piece.userData.zLayer === layer;
    });

    previewMesh.visible = false;
}

// ════════════════════════════════════════════════════════════════
//  遊戲狀態
// ════════════════════════════════════════════════════════════════

/** 3D 棋盤陣列：board3d[x][y][z] = 0（空）| 1（黑）| 2（白） */
let board3d = createEmptyBoard();

let currentPlayer = 1;   // 1 = 黑方，2 = 白方
let gameOver      = false;

const piecesGroup = new THREE.Group();
pivot.add(piecesGroup);

/** 回傳一個全空的 5×5×5 陣列 */
function createEmptyBoard() {
    return Array(BOARD).fill(0).map(() =>
        Array(BOARD).fill(0).map(() =>
            Array(BOARD).fill(0)
        )
    );
}

// ── 落子預覽 ────────────────────────────────────────────────────
const previewGeo  = new THREE.SphereGeometry(CELL * 0.28, 16, 16);
const previewMat  = new THREE.MeshPhongMaterial({
    color: 0x88aaff, transparent: true, opacity: 0.4, depthWrite: false
});
const previewMesh = new THREE.Mesh(previewGeo, previewMat);
previewMesh.visible = false;
pivot.add(previewMesh);

// ════════════════════════════════════════════════════════════════
//  UI 互動
// ════════════════════════════════════════════════════════════════

/** 顯示底部錯誤訊息（2.2 秒後自動消失） */
function showError(msg) {
    const el = document.getElementById('error-msg');
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.style.opacity = '0', 2200);
}

/** 根據輸入框更新落子預覽球 */
function updatePreview() {
    const x = parseInt(document.getElementById('input-x').value);
    const y = parseInt(document.getElementById('input-y').value);
    const z = parseInt(document.getElementById('input-z').value);

    const valid = !isNaN(x) && !isNaN(y) && !isNaN(z)
        && x >= 0 && x < BOARD
        && y >= 0 && y < BOARD
        && z >= 0 && z < BOARD
        && board3d[x][y][z] === 0
        && !gameOver;

    if (valid) {
        previewMesh.position.set(x*CELL-OFF, y*CELL-OFF, z*CELL-OFF);
        previewMesh.visible = activeLayer === 'all' || activeLayer === z;
        previewMat.color.set(currentPlayer === 1 ? 0x777777 : 0xaaccff);
    } else {
        previewMesh.visible = false;
    }
}

/** 更新左上角玩家資訊 */
function updatePlayerUI() {
    const isBlack = currentPlayer === 1;
    document.getElementById('player-name').textContent = isBlack ? '黑方' : '白方';
    document.getElementById('player-dot').className =
        'player-dot ' + (isBlack ? 'dot-black' : 'dot-white');
}

// ── 事件綁定 ────────────────────────────────────────────────────
['input-x', 'input-y', 'input-z'].forEach(id => {
    document.getElementById(id).addEventListener('input',   updatePreview);
    document.getElementById(id).addEventListener('keydown', e => {
        if (e.key === 'Enter') placePiece();
    });
});

document.getElementById('place-btn').addEventListener('click', placePiece);
document.getElementById('reset-btn').addEventListener('click', resetGame);

document.querySelectorAll('.layer-btn').forEach(btn =>
    btn.addEventListener('click', () => {
        const v = btn.dataset.layer;
        setLayer(v === 'all' ? 'all' : parseInt(v));
    })
);

// ════════════════════════════════════════════════════════════════
//  落子邏輯
// ════════════════════════════════════════════════════════════════

/** 讀取輸入框，驗證後執行落子 */
function placePiece() {
    if (gameOver) { showError('遊戲已結束，請重新開始'); return; }

    const x = parseInt(document.getElementById('input-x').value);
    const y = parseInt(document.getElementById('input-y').value);
    const z = parseInt(document.getElementById('input-z').value);

    if ([x, y, z].some(v => isNaN(v) || v < 0 || v >= BOARD)) {
        showError('座標必須在 0 到 4 之間');
        return;
    }
    if (board3d[x][y][z] !== 0) {
        showError(`(${x}, ${y}, ${z}) 已有棋子`);
        return;
    }

    // 更新棋盤狀態並生成棋子
    board3d[x][y][z] = currentPlayer;
    spawnPiece(x, y, z, currentPlayer);

    if (checkWin(x, y, z)) {
        gameOver = true;
        previewMesh.visible = false;
        document.getElementById('status-text').textContent =
            `🎉 ${currentPlayer === 1 ? '黑方' : '白方'} 獲勝！`;
    } else {
        currentPlayer = 3 - currentPlayer;  // 1 ↔ 2
        updatePlayerUI();
        ['input-x', 'input-y', 'input-z'].forEach(id =>
            document.getElementById(id).value = ''
        );
        previewMesh.visible = false;
        document.getElementById('input-x').focus();
    }
}

/**
 * 在場景中生成一顆棋子（帶入場動畫）
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {number} player  1（黑）或 2（白）
 */
function spawnPiece(x, y, z, player) {
    const isBlack = player === 1;

    // 核心球體
    const core = new THREE.Mesh(
        new THREE.SphereGeometry(CELL * 0.29, 24, 24),
        new THREE.MeshPhongMaterial({
            color:    isBlack ? 0x1e1e1e : 0xf2f2f2,
            emissive: isBlack ? 0x111111 : 0x2a2a2a,
            specular: isBlack ? 0x334455 : 0xffffff,
            shininess: isBlack ? 60 : 110,
        })
    );

    // 半透明外殼（增加可見度）
    const shell = new THREE.Mesh(
        new THREE.SphereGeometry(CELL * 0.37, 14, 14),
        new THREE.MeshBasicMaterial({
            color: isBlack ? 0x3355aa : 0x99ccee,
            transparent: true, opacity: 0.12,
            depthWrite: false, side: THREE.BackSide,
        })
    );

    // 識別光環
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(CELL * 0.31, 0.028, 8, 32),
        new THREE.MeshBasicMaterial({
            color: isBlack ? 0x5577aa : 0x88ccee,
            transparent: true, opacity: 0.55,
        })
    );
    ring.rotation.x = Math.PI / 2;

    // 組合
    const group = new THREE.Group();
    group.add(shell);
    group.add(core);
    group.add(ring);
    group.position.set(x*CELL-OFF, y*CELL-OFF, z*CELL-OFF);
    group.userData.zLayer  = z;
    group.userData.isPiece = true;
    group.visible = activeLayer === 'all' || activeLayer === z;
    group.scale.set(0.01, 0.01, 0.01);
    piecesGroup.add(group);

    // 彈跳入場動畫
    let t = 0;
    (function grow() {
        t += 0.09;
        const s = t < 1
            ? (t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t)
            : 1;
        group.scale.set(s, s, s);
        if (t < 1) requestAnimationFrame(grow);
    })();
}

/** 重置遊戲至初始狀態 */
function resetGame() {
    board3d = createEmptyBoard();
    while (piecesGroup.children.length)
        piecesGroup.remove(piecesGroup.children[0]);

    currentPlayer = 1;
    gameOver = false;
    previewMesh.visible = false;

    document.getElementById('status-text').textContent = '';
    ['input-x', 'input-y', 'input-z'].forEach(id =>
        document.getElementById(id).value = ''
    );

    setLayer('all');
    updatePlayerUI();
    document.getElementById('input-x').focus();
}

// ════════════════════════════════════════════════════════════════
//  勝負判斷
// ════════════════════════════════════════════════════════════════

/**
 * 檢查最後落子位置是否形成五子連線
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @returns {boolean}
 */
function checkWin(x, y, z) {
    const player = board3d[x][y][z];

    // 13 個方向向量（每個代表一條軸線，與其反方向合併計算）
    const directions = [
        [1, 0, 0], [0, 1, 0], [0, 0, 1],          // 三軸
        [1, 1, 0], [1,-1, 0], [1, 0, 1], [1, 0,-1], // 平面對角
        [0, 1, 1], [0, 1,-1],                       // YZ 對角
        [1, 1, 1], [1, 1,-1], [1,-1, 1], [-1, 1, 1] // 空間對角
    ];

    for (const [dx, dy, dz] of directions) {
        let count = 1;

        for (const sign of [1, -1]) {
            for (let i = 1; i < 5; i++) {
                const nx = x + sign * i * dx;
                const ny = y + sign * i * dy;
                const nz = z + sign * i * dz;

                if (nx < 0 || nx >= BOARD ||
                    ny < 0 || ny >= BOARD ||
                    nz < 0 || nz >= BOARD ||
                    board3d[nx][ny][nz] !== player) break;

                count++;
            }
        }

        if (count >= 5) return true;
    }

    return false;
}

// ════════════════════════════════════════════════════════════════
//  初始化 & 渲染迴圈
// ════════════════════════════════════════════════════════════════

buildGrid();
buildAxisLabels();

function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) pivot.rotation.y += 0.0007;  // 靜止時緩慢自轉
    renderer.render(scene, camera);
}
animate();

// 初始 focus
setTimeout(() => document.getElementById('input-x').focus(), 300);
