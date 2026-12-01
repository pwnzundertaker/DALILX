
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

let scene;
let camera;
let renderer;
let animationFrame;
let resizeObserver;

window.initInspectionScene = function () {
    const container = document.getElementById("inspectionScene");

    if (!container) {
        console.error("Контейнер 3D-сцены не найден");
        return;
    }

    // Очистка предыдущей сцены
    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    if (resizeObserver) {
        resizeObserver.disconnect();
    }

    if (renderer) {
        renderer.dispose();
    }

    container.innerHTML = "";

    // ОСНОВА СЦЕНЫ
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x172438);

    camera = new THREE.PerspectiveCamera(
        70,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.set(0, 2, 7);
    camera.lookAt(0, 1, 0);

    // УПРАВЛЕНИЕ ОТ ПЕРВОГО ЛИЦА
    const controls = {
        moveForward: false,
        moveBackward: false,
        moveLeft: false,
        moveRight: false
    };

    let yaw = 0;
    let pitch = 0;

    const movementSpeed = 4;
    const mouseSensitivity = 0.002;

    const movementDirection = new THREE.Vector3();
    const rightDirection = new THREE.Vector3();

    let previousTime = performance.now();

    // ГРАНИЦЫ СТОЛКНОВЕНИЙ С МЕБЕЛЬЮ
const collisionBoxes = [
    {
        name: "Стол",
        minX: -1.35,
        maxX: 1.35,
        minZ: -1.65,
        maxZ: -0.35
    },
    {
        name: "Шкаф",
        minX: 4.2,
        maxX: 6,
        minZ: -3.1,
        maxZ: -2
    },
    {
        name: "Кровать",
        minX: -4.1,
        maxX: -1.5,
        minZ: -4.3,
        maxZ: -1.1
    },
    {
        name: "Стул",
        minX: 1.9,
        maxX: 3.1,
        minZ: 1,
        maxZ: 2.5
    },
    {
        name: "Дверь",
        minX: 3.3,
        maxX: 4.7,
        minZ: -5.95,
        maxZ: -5.65
    }
];

// Радиус персонажа
const playerRadius = 0.35;
    renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true
    });

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // ЗАХВАТ МЫШИ
    renderer.domElement.addEventListener("click", () => {
        if (document.pointerLockElement !== renderer.domElement) {
            renderer.domElement.requestPointerLock();
        }
    });

    // ОБРАБОТКА ДВИЖЕНИЯ МЫШИ
    document.addEventListener("mousemove", (event) => {
        if (document.pointerLockElement !== renderer.domElement) return;

        yaw -= event.movementX * mouseSensitivity;
        pitch -= event.movementY * mouseSensitivity;

        pitch = Math.max(
            -Math.PI / 2 + 0.1,
            Math.min(Math.PI / 2 - 0.1, pitch)
        );

        camera.rotation.order = "YXZ";
        camera.rotation.set(pitch, yaw, 0);
    });

    // НАЖАТИЕ КЛАВИШ
    document.addEventListener("keydown", (event) => {
        switch (event.code) {
            case "KeyW":
                controls.moveForward = true;
                break;
            case "KeyS":
                controls.moveBackward = true;
                break;
            case "KeyA":
                controls.moveLeft = true;
                break;
            case "KeyD":
                controls.moveRight = true;
                break;
        }
    });

    // ОТПУСКАНИЕ КЛАВИШ
    document.addEventListener("keyup", (event) => {
        switch (event.code) {
            case "KeyW":
                controls.moveForward = false;
                break;
            case "KeyS":
                controls.moveBackward = false;
                break;
            case "KeyA":
                controls.moveLeft = false;
                break;
            case "KeyD":
                controls.moveRight = false;
                break;
        }
    });

    // СБРОС КЛАВИШ ПРИ ПОТЕРЕ ФОКУСА
    document.addEventListener("pointerlockchange", () => {
        if (document.pointerLockElement !== renderer.domElement) {
            controls.moveForward = false;
            controls.moveBackward = false;
            controls.moveLeft = false;
            controls.moveRight = false;
        }
    });

    // ОСВЕЩЕНИЕ
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2);
    mainLight.position.set(4, 8, 5);
    mainLight.castShadow = true;
    scene.add(mainLight);

    // ПОЛ
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 12),
        new THREE.MeshStandardMaterial({
            color: 0x777b82,
            roughness: 0.9
        })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // СТЕНЫ
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xc5c8cc,
        roughness: 0.9
    });

    function createWall(width, height, depth, x, y, z) {
        const wall = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            wallMaterial
        );

        wall.position.set(x, y, z);
        wall.receiveShadow = true;
        wall.castShadow = true;

        scene.add(wall);
    }

    createWall(12, 4, 0.2, 0, 2, -6);
    createWall(0.2, 4, 12, -6, 2, 0);
    createWall(0.2, 4, 12, 6, 2, 0);

    // СТОЛ
    const table = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.15, 1.2),
        new THREE.MeshStandardMaterial({
            color: 0x654321
        })
    );

    table.position.set(0, 1, -1);
    table.castShadow = true;
    table.receiveShadow = true;
    scene.add(table);

    // НОЖКИ СТОЛА
    for (const x of [-1, 1]) {
        for (const z of [-0.4, 0.4]) {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.12, 1, 0.12),
                new THREE.MeshStandardMaterial({
                    color: 0x38291d
                })
            );

            leg.position.set(x, 0.5, z - 1);
            scene.add(leg);
        }
    }

    // ДВЕРЬ
    const door = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 2.5, 0.12),
        new THREE.MeshStandardMaterial({
            color: 0x65432f,
            roughness: 0.8
        })
    );

    door.position.set(4, 1.25, -5.82);
    scene.add(door);

    // ДВЕРНАЯ РУЧКА
    const handle = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            metalness: 0.8,
            roughness: 0.3
        })
    );

    handle.position.set(3.55, 1.2, -5.72);
    scene.add(handle);

    // ОКОННАЯ РАМА
    const windowFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.5, 2),
        new THREE.MeshStandardMaterial({
            color: 0xeeeeee,
            roughness: 0.5
        })
    );

    windowFrame.position.set(-5.82, 2.3, -2);
    scene.add(windowFrame);

    // СТЕКЛО
    const windowGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 1.3, 1.8),
        new THREE.MeshStandardMaterial({
            color: 0x75b9d1,
            transparent: true,
            opacity: 0.45,
            roughness: 0.2
        })
    );

    windowGlass.position.set(-5.75, 2.3, -2);
    scene.add(windowGlass);

    // ШКАФ
    const cabinet = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 2.2, 0.6),
        new THREE.MeshStandardMaterial({
            color: 0x70452b
        })
    );

    cabinet.position.set(5.1, 1.1, -2.5);
    scene.add(cabinet);

    // ДВЕРЦЫ ШКАФА
    for (const x of [4.76, 5.44]) {
        const cabinetDoor = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 2.1, 0.04),
            new THREE.MeshStandardMaterial({
                color: 0x855735
            })
        );

        cabinetDoor.position.set(x, 1.1, -2.17);
        scene.add(cabinetDoor);
    }

    // КРОВАТЬ
    const bed = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.35, 3),
        new THREE.MeshStandardMaterial({
            color: 0x5c493d
        })
    );

    bed.position.set(-2.8, 0.45, -2.7);
    scene.add(bed);

    // МАТРАС
    const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.25, 2.9),
        new THREE.MeshStandardMaterial({
            color: 0xd6d0c5
        })
    );

    mattress.position.set(-2.8, 0.75, -2.7);
    scene.add(mattress);

    // ПОДУШКА
    const pillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.18, 0.6),
        new THREE.MeshStandardMaterial({
            color: 0xf0eee8
        })
    );

    pillow.position.set(-2.8, 0.96, -3.8);
    scene.add(pillow);

    // СТУЛ
    const chairSeat = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.15, 0.9),
        new THREE.MeshStandardMaterial({
            color: 0x654321
        })
    );

    chairSeat.position.set(2.5, 0.9, 1.5);
    scene.add(chairSeat);

    // НОЖКИ СТУЛА
    for (const x of [2.15, 2.85]) {
        for (const z of [1.15, 1.85]) {
            const chairLeg = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.9, 0.1),
                new THREE.MeshStandardMaterial({
                    color: 0x38291d
                })
            );

            chairLeg.position.set(x, 0.45, z);
            scene.add(chairLeg);
        }
    }

    // СПИНКА СТУЛА
    const chairBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1, 0.12),
        new THREE.MeshStandardMaterial({
            color: 0x654321
        })
    );

    chairBack.position.set(2.5, 1.4, 1.9);
    scene.add(chairBack);

    // ОБЪЕКТЫ-ДОКАЗАТЕЛЬСТВА
    const evidenceObjects = [];

    function addEvidence(mesh, id) {
        mesh.userData.evidenceId = id;
        mesh.userData.recorded = false;

        if (mesh.material.emissive) {
            mesh.userData.originalEmissive =
                mesh.material.emissive.getHex();
        }

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        scene.add(mesh);
        evidenceObjects.push(mesh);
    }

    // 1. МОБИЛЬНЫЙ ТЕЛЕФОН
    const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.04, 0.45),
        new THREE.MeshStandardMaterial({
            color: 0x171717,
            emissive: 0x000000
        })
    );

    phone.position.set(0.5, 1.12, -1);
    addEvidence(phone, 1);

    // 2. КОШЕЛЁК
    const wallet = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.08, 0.25),
        new THREE.MeshStandardMaterial({
            color: 0x654321,
            emissive: 0x000000
        })
    );

    wallet.position.set(-1, 0.12, 0.5);
    addEvidence(wallet, 2);

    // 3. КЛЮЧ
    const key = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.025, 8, 16),
        new THREE.MeshStandardMaterial({
            color: 0xc0c0c0,
            metalness: 0.8,
            emissive: 0x000000
        })
    );

    key.position.set(1.2, 1.12, -1.2);
    addEvidence(key, 3);

    // 4. КРУЖКА
    const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.25, 24),
        new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0x000000
        })
    );

    cup.position.set(0.8, 1.2, -0.8);
    addEvidence(cup, 4);

    // 5. КНИГА
    const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.08, 0.55),
        new THREE.MeshStandardMaterial({
            color: 0x8b2525,
            emissive: 0x000000
        })
    );

    book.position.set(2.5, 0.12, -0.5);
    addEvidence(book, 5);

    // 6. СЛЕД ОБУВИ
    const footprint = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.015, 0.5),
        new THREE.MeshStandardMaterial({
            color: 0x292929,
            emissive: 0x000000
        })
    );

    footprint.position.set(-0.5, 0.015, 1.5);
    footprint.rotation.y = 0.4;
    addEvidence(footprint, 6);

    // ОПИСАНИЯ ДОКАЗАТЕЛЬСТВ
    const evidenceDescriptions = {
        1: {
            name: "Мобильный телефон",
            description: "Предмет обнаружен на столе. Необходимо осмотреть корпус и зафиксировать его состояние."
        },
        2: {
            name: "Кошелёк",
            description: "Предмет обнаружен на полу. Требуется осмотр внешнего состояния."
        },
        3: {
            name: "Ключ",
            description: "Металлический предмет. Необходимо зафиксировать форму и особенности."
        },
        4: {
            name: "Кружка",
            description: "Предмет посуды. Требуется осмотр поверхности и возможных следов."
        },
        5: {
            name: "Книга",
            description: "Печатное издание. Необходимо зафиксировать внешний вид и расположение."
        },
        6: {
            name: "Предполагаемый след обуви",
            description: "Условный след на полу. Требуется осмотр и фиксация."
        }
    };

    // СИСТЕМА ВЫБОРА ОБЪЕКТОВ
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let hoveredEvidence = null;
    let selectedEvidenceObject = null;

    function restoreHighlight(object) {
        if (!object) return;

        object.material.emissive.setHex(
            object.userData.originalEmissive ?? 0x000000
        );
    }

    function getEvidenceAtPosition(event) {
        const rect = renderer.domElement.getBoundingClientRect();

        mouse.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        mouse.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(
            evidenceObjects,
            false
        );

        return intersects.length
            ? intersects[0].object
            : null;
    }

    // ПОДСВЕТКА ПРИ НАВЕДЕНИИ
    renderer.domElement.addEventListener("mousemove", (event) => {
        const selectedObject = getEvidenceAtPosition(event);

        if (hoveredEvidence && hoveredEvidence !== selectedObject) {
            restoreHighlight(hoveredEvidence);
        }

        hoveredEvidence = selectedObject;

        if (hoveredEvidence) {
            hoveredEvidence.material.emissive.setHex(0x555500);
            renderer.domElement.style.cursor = "pointer";
        } else {
            renderer.domElement.style.cursor = "default";
        }
    });

    // КЛИК ПО ДОКАЗАТЕЛЬСТВУ
    renderer.domElement.addEventListener("click", (event) => {
        const object = getEvidenceAtPosition(event);

        if (!object) return;

        selectedEvidenceObject = object;

        const id = object.userData.evidenceId;
        const evidence = evidenceDescriptions[id];

        const placeholder = document.getElementById(
            "evidenceDetailsPlaceholder"
        );

        const info = document.getElementById("evidenceInfo");

        if (!placeholder || !info) {
            console.error("Карточка доказательства не найдена в HTML");
            return;
        }

        placeholder.hidden = true;
        info.hidden = false;

        document.getElementById("selectedEvidenceId").textContent = id;

        document.getElementById("selectedEvidenceName").textContent =
            evidence.name;

        document.getElementById("selectedEvidenceDescription").textContent =
            evidence.description;

        document.getElementById("selectedEvidenceStatus").textContent =
            object.userData.recorded
                ? "Зафиксирован"
                : "Не зафиксирован";

        document.getElementById("recordEvidence").textContent =
            object.userData.recorded
                ? "Доказательство зафиксировано"
                : "Зафиксировать доказательство";
    });



   
// ФИКСАЦИЯ ДОКАЗАТЕЛЬСТВ И ПРОГРЕСС ОСМОТРА
const recordButton = document.getElementById("recordEvidence");

function updateInspectionProgress() {
    const recordedCount = evidenceObjects.filter(
        object => object.userData.recorded
    ).length;

    const percentage = Math.round(
        (recordedCount / evidenceObjects.length) * 100
    );

    const progressElement = document.getElementById(
        "inspectionProgress"
    );

    if (progressElement) {
        progressElement.textContent =
            `${percentage}% (${recordedCount}/${evidenceObjects.length})`;
    }
}

// Начальное значение прогресса
updateInspectionProgress();

if (recordButton) {
    recordButton.onclick = () => {
        if (!selectedEvidenceObject) return;

        selectedEvidenceObject.userData.recorded = true;

        document.getElementById("selectedEvidenceStatus").textContent =
            "Зафиксирован";

        recordButton.textContent =
            "Доказательство зафиксировано";

        updateInspectionProgress();

        console.log(
            "Зафиксировано доказательство №" +
            selectedEvidenceObject.userData.evidenceId
        );
    };
}


    // ============================================================
    // DALILX: ФОТОАРХИВ, УВЕЛИЧЕНИЕ, УДАЛЕНИЕ И ЭКСПОРТ
    // Фотографии сохраняются в IndexedDB и остаются после перезагрузки.
    // ============================================================
    const photoButton = document.getElementById("takeEvidencePhoto");
    const photosContainer = document.getElementById("evidencePhotos");
    const PHOTO_DB_NAME = "DalilXForensicArchive";
    const PHOTO_STORE_NAME = "photos";
    let photoDatabase = null;

    function injectPhotoArchiveStyles() {
        if (document.getElementById("dalilx-photo-archive-styles")) return;
        const style = document.createElement("style");
        style.id = "dalilx-photo-archive-styles";
        style.textContent = `
            #evidencePhotos{width:100%;max-width:100%;margin-top:14px;display:block;overflow:hidden}
            .dx-archive-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}
            .dx-archive-head strong{font-size:13px;color:#eaf2ff}
            .dx-archive-actions{display:flex;gap:6px;flex-wrap:wrap}
            .dx-archive-actions button,.dx-photo-delete{border:1px solid #36516f;border-radius:6px;padding:7px 9px;background:#172b43;color:#dceaff;font-size:11px;cursor:pointer}
            .dx-archive-actions button:disabled{opacity:.45;cursor:not-allowed}
            .dx-photo-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px}
            .dx-photo-card{min-width:0;background:#101d30;border:1px solid #30445f;border-radius:8px;padding:8px;overflow:hidden}
            .dx-photo-thumb{display:block;width:100%;height:112px;object-fit:contain;background:#080f19;border-radius:5px;cursor:zoom-in}
            .dx-photo-meta{font-size:11px;line-height:1.45;color:#dceaff;margin:7px 0;overflow-wrap:anywhere}
            .dx-photo-meta small{display:block;color:#91a9c4;margin-top:3px}
            .dx-photo-delete{color:#ffb8b8;border-color:#75434b}
            .dx-photo-empty{font-size:12px;color:#91a9c4;padding:12px;background:#101d30;border-radius:7px}
            .dx-photo-modal{position:fixed;inset:0;z-index:99999;background:rgba(2,8,16,.92);display:flex;align-items:center;justify-content:center;padding:24px}
            .dx-photo-modal[hidden]{display:none}
            .dx-photo-modal-inner{max-width:min(1100px,96vw);max-height:94vh;display:flex;flex-direction:column;gap:10px;align-items:center}
            .dx-photo-modal img{max-width:100%;max-height:78vh;object-fit:contain;background:#101820;border-radius:8px}
            .dx-photo-modal-caption{color:#fff;text-align:center;font-size:13px}
            .dx-photo-modal-close{align-self:flex-end;background:#243950;color:white;border:1px solid #58718b;border-radius:7px;padding:8px 14px;cursor:pointer}
            #takeEvidencePhoto{width:100%;margin-top:8px;padding:10px;background:#1677e8;color:#fff;border:0;border-radius:6px;cursor:pointer}
            #takeEvidencePhoto:hover{background:#0863cb}
        `;
        document.head.appendChild(style);
    }

    function openPhotoDatabase() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error("Браузер не поддерживает IndexedDB"));
                return;
            }
            const request = indexedDB.open(PHOTO_DB_NAME, 1);
            request.onupgradeneeded = () => {
                const db = request.result;
                if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) {
                    db.createObjectStore(PHOTO_STORE_NAME, { keyPath: "id" });
                }
            };
            request.onsuccess = () => {
                photoDatabase = request.result;
                resolve(photoDatabase);
            };
            request.onerror = () => reject(request.error);
        });
    }

    async function photoStore(mode, operation) {
        if (!photoDatabase) await openPhotoDatabase();
        return new Promise((resolve, reject) => {
            const transaction = photoDatabase.transaction(PHOTO_STORE_NAME, mode);
            const store = transaction.objectStore(PHOTO_STORE_NAME);
            let request;
            try { request = operation(store); }
            catch (error) { reject(error); return; }
            transaction.oncomplete = () => resolve(request ? request.result : true);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error || new Error("Операция с архивом отменена"));
        });
    }

    async function getAllPhotos() {
        return await photoStore("readonly", store => store.getAll());
    }

    async function savePhotoRecord(record) {
        return await photoStore("readwrite", store => store.put(record));
    }

    async function deletePhotoRecord(id) {
        return await photoStore("readwrite", store => store.delete(id));
    }

    function getCaseTitle() {
        const element = document.getElementById("inspectionCaseName");
        return element?.textContent?.trim() || "Осмотр места происшествия";
    }

    function createPhotoModal() {
        let modal = document.getElementById("dalilxPhotoModal");
        if (modal) return modal;
        modal = document.createElement("div");
        modal.className = "dx-photo-modal";
        modal.id = "dalilxPhotoModal";
        modal.hidden = true;
        modal.innerHTML = `
            <div class="dx-photo-modal-inner">
                <button type="button" class="dx-photo-modal-close" id="dxPhotoModalClose">Закрыть ✕</button>
                <img id="dxPhotoModalImage" alt="Увеличенная фотография доказательства">
                <div class="dx-photo-modal-caption" id="dxPhotoModalCaption"></div>
            </div>`;
        document.body.appendChild(modal);
        modal.querySelector("#dxPhotoModalClose").addEventListener("click", () => modal.hidden = true);
        modal.addEventListener("click", event => {
            if (event.target === modal) modal.hidden = true;
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") modal.hidden = true;
        });
        return modal;
    }

    function showPhotoLarge(record) {
        const modal = createPhotoModal();
        modal.querySelector("#dxPhotoModalImage").src = record.dataUrl;
        modal.querySelector("#dxPhotoModalCaption").textContent =
            `Объект №${record.evidenceId} — ${record.evidenceName} · ${new Date(record.createdAt).toLocaleString()}`;
        modal.hidden = false;
    }

    function downloadTextFile(filename, content, mime = "text/html;charset=utf-8") {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    async function renderPhotoArchive() {
        if (!photosContainer) return;
        injectPhotoArchiveStyles();
        let records = [];
        try {
            records = await getAllPhotos();
        } catch (error) {
            photosContainer.innerHTML = `<div class="dx-photo-empty">Не удалось открыть фотоархив: ${String(error.message || error)}</div>`;
            return;
        }

        records.sort((a, b) => b.createdAt - a.createdAt);
        photosContainer.innerHTML = `
            <div class="dx-archive-head">
                <strong>Фотоархив осмотра (${records.length})</strong>
                <div class="dx-archive-actions">
                    <button type="button" id="dxExportArchive" ${records.length ? "" : "disabled"}>Экспорт архива</button>
                </div>
            </div>
            <div class="dx-photo-list" id="dxPhotoList"></div>`;

        const list = photosContainer.querySelector("#dxPhotoList");
        if (!records.length) {
            list.innerHTML = `<div class="dx-photo-empty">Фотографий пока нет. Выберите объект в 3D-сцене и нажмите «Сфотографировать объект».</div>`;
        } else {
            for (const record of records) {
                const card = document.createElement("article");
                card.className = "dx-photo-card";
                const image = document.createElement("img");
                image.className = "dx-photo-thumb";
                image.src = record.dataUrl;
                image.alt = `Доказательство №${record.evidenceId}`;
                image.title = "Нажмите, чтобы увеличить";
                image.addEventListener("click", () => showPhotoLarge(record));

                const meta = document.createElement("div");
                meta.className = "dx-photo-meta";
                const title = document.createElement("strong");
                title.textContent = `Объект №${record.evidenceId}: ${record.evidenceName}`;
                const date = document.createElement("small");
                date.textContent = new Date(record.createdAt).toLocaleString();
                const caseName = document.createElement("small");
                caseName.textContent = record.caseTitle || "Осмотр";
                meta.append(title, date, caseName);

                const actions = document.createElement("div");
                actions.className = "dx-archive-actions";
                const download = document.createElement("button");
                download.type = "button";
                download.textContent = "Скачать";
                download.addEventListener("click", () => {
                    const a = document.createElement("a");
                    a.href = record.dataUrl;
                    a.download = `DalilX_evidence_${record.evidenceId}_${record.createdAt}.png`;
                    a.click();
                });
                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "dx-photo-delete";
                remove.textContent = "Удалить";
                remove.addEventListener("click", async () => {
                    if (!confirm(`Удалить фотографию объекта №${record.evidenceId}?`)) return;
                    try {
                        await deletePhotoRecord(record.id);
                        await renderPhotoArchive();
                    } catch (error) {
                        alert("Не удалось удалить снимок: " + (error.message || error));
                    }
                });
                actions.append(download, remove);
                card.append(image, meta, actions);
                list.appendChild(card);
            }
        }

        photosContainer.querySelector("#dxExportArchive")?.addEventListener("click", async () => {
            const all = await getAllPhotos();
            if (!all.length) return;
            all.sort((a, b) => a.createdAt - b.createdAt);
            const cards = all.map(record => `
                <article class="photo">
                    <h2>Объект №${record.evidenceId} — ${escapeHtml(record.evidenceName)}</h2>
                    <p>${escapeHtml(record.caseTitle || "Осмотр")} · ${new Date(record.createdAt).toLocaleString()}</p>
                    <img src="${record.dataUrl}" alt="Доказательство №${record.evidenceId}">
                </article>`).join("");
            const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DalilX — Фотоархив</title><style>body{font:16px Arial,sans-serif;background:#eef2f6;color:#172333;margin:0;padding:24px}.wrap{max-width:1000px;margin:auto}h1{margin-top:0}.photo{background:white;padding:18px;margin:18px 0;border-radius:10px;box-shadow:0 2px 10px #0001;break-inside:avoid}.photo img{display:block;max-width:100%;max-height:75vh;margin:auto;object-fit:contain}.photo p{color:#586779;font-size:13px}</style></head><body><main class="wrap"><h1>DalilX — Фотоархив осмотра</h1><p>Всего фотографий: ${all.length}</p>${cards}</main></body></html>`;
            downloadTextFile(`DalilX_photo_archive_${Date.now()}.html`, html);
        });
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[char]));
    }

    if (photoButton) {
        photoButton.onclick = async () => {
            if (!selectedEvidenceObject) {
                alert("Сначала выберите объект в виртуальной комнате.");
                return;
            }
            try {
                renderer.render(scene, camera);
                const dataUrl = renderer.domElement.toDataURL("image/png");
                const id = selectedEvidenceObject.userData.evidenceId;
                const evidence = evidenceDescriptions[id];
                const record = {
                    id: `photo-${Date.now()}-${Math.random().toString(16).slice(2)}`,
                    evidenceId: id,
                    evidenceName: evidence?.name || `Объект №${id}`,
                    caseTitle: getCaseTitle(),
                    createdAt: Date.now(),
                    dataUrl
                };
                await savePhotoRecord(record);
                await renderPhotoArchive();
            } catch (error) {
                console.error("Ошибка фотофиксации:", error);
                alert("Не удалось сохранить фотографию. Проверьте свободное место в браузере и повторите попытку.");
            }
        };
    }

    // Загружаем ранее сохранённые снимки при открытии сцены.
    renderPhotoArchive();


   
    function animate() {
        animationFrame = requestAnimationFrame(animate);

        const currentTime = performance.now();
        const deltaTime = Math.min(
            (currentTime - previousTime) / 1000,
            0.05
        );

        previousTime = currentTime;

        // Направление движения относительно взгляда камеры
        movementDirection.set(0, 0, 0);

        if (controls.moveForward) movementDirection.z -= 1;
        if (controls.moveBackward) movementDirection.z += 1;
        if (controls.moveLeft) movementDirection.x -= 1;
        if (controls.moveRight) movementDirection.x += 1;

        if (movementDirection.lengthSq() > 0) {
            movementDirection.normalize();

            // Направление вперёд
            const forward = new THREE.Vector3(
                -Math.sin(yaw),
                0,
                -Math.cos(yaw)
            );

            // Направление вправо
            rightDirection.set(
                Math.cos(yaw),
                0,
                -Math.sin(yaw)
            );

            const movement = new THREE.Vector3();

            movement.addScaledVector(
                forward,
                -movementDirection.z
            );

            movement.addScaledVector(
                rightDirection,
                movementDirection.x
            );

            movement.normalize();
            movement.multiplyScalar(movementSpeed * deltaTime);

// Проверяем столкновения по оси X
const nextX = camera.position.x + movement.x;

const collisionX = collisionBoxes.some(box => {
    const closestX = THREE.MathUtils.clamp(
        nextX,
        box.minX,
        box.maxX
    );

    const closestZ = THREE.MathUtils.clamp(
        camera.position.z,
        box.minZ,
        box.maxZ
    );

    const distanceX = nextX - closestX;
    const distanceZ = camera.position.z - closestZ;

    return (
        distanceX * distanceX +
        distanceZ * distanceZ
    ) < playerRadius * playerRadius;
});

if (!collisionX) {
    camera.position.x = nextX;
}

// Проверяем столкновения по оси Z
const nextZ = camera.position.z + movement.z;

const collisionZ = collisionBoxes.some(box => {
    const closestX = THREE.MathUtils.clamp(
        camera.position.x,
        box.minX,
        box.maxX
    );

    const closestZ = THREE.MathUtils.clamp(
        nextZ,
        box.minZ,
        box.maxZ
    );

    const distanceX = camera.position.x - closestX;
    const distanceZ = nextZ - closestZ;

    return (
        distanceX * distanceX +
        distanceZ * distanceZ
    ) < playerRadius * playerRadius;
});

if (!collisionZ) {
    camera.position.z = nextZ;
}
        }

        // Ограничиваем перемещение границами комнаты
        camera.position.x = THREE.MathUtils.clamp(
            camera.position.x,
            -5.3,
            5.3
        );

        camera.position.z = THREE.MathUtils.clamp(
            camera.position.z,
            -5.3,
            5.3
        );

        // Высота глаз
        camera.position.y = 1.7;

        renderer.render(scene, camera);
    }


    animate();

    // ИЗМЕНЕНИЕ РАЗМЕРА СЦЕНЫ
    resizeObserver = new ResizeObserver(() => {
        if (!container.clientWidth || !container.clientHeight) return;

        camera.aspect =
            container.clientWidth / container.clientHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            container.clientWidth,
            container.clientHeight
        );
    });

    resizeObserver.observe(container);
};
