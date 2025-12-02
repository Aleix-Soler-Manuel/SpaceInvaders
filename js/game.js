/**
 * ==========================================
 * 1. CONFIGURACIÓN GENERAL
 * ==========================================
 */
const CONFIG = {
    gameWidth: 1000,
    gameHeight: 720,

    // --- AJUSTES DEL JUGADOR ---
    initialLives: 3, 
    playerSpeed: 6, 
    playerWidth: 64,
    playerHeight: 64,
    playerInvulnerableTime: 180,
    playerBlinkSpeed: 10, 
    exhaustAnimSpeed: 10,
    
    bulletSpeed: 10, 
    bulletWidth: 32,
    bulletHeight: 32,
    bulletAnimSpeed: 5, 

    // Curva de dificultad Enemigos
    enemyBaseSpeed: 1.25, 
    levelSpeedInc: 0.15,    
    enemyVerticalSpeed: 0.5, 
    levelVerticalInc: 0.05,
    enemiesPerLevelBase: 5, 
    enemiesIncPerLevel: 3,  

    // --- NUEVA CONFIGURACIÓN ENEMIGO 3 (SHIP3) ---
    enemy3FireRate: 180, 
    enemy3BulletSpeed: 5, 
    enemyBulletSize: 100, // Usando 24x24 como un tamaño estándar visible
    enemyStraightBulletSpeed: 6, // <--- AÑADIDO: Velocidad para el disparo recto (Ship3)
    
    enemyWidth: 100,
    enemyHeight: 100,
    enemyPadding: 20,
    enemyRows: 3,
    enemyCols: 8,
    enemySpawnInterval: 60,

    // --- AJUSTES DE PROGRESIÓN ---
    bossWaveFrequency: 2, 
    bossBaseHp: 50,          
    bossHpInc: 30,           
    bossScale: 4.0,          
    bossEnterSpeed: 1.5,     

// --- AJUSTES DE SALIDA DEL BOSS ---
    bossExplosionDuration: 180,  // <--- NUEVO: Duración de la explosión en el sitio (3 segundos a 60 FPS)
    bossExitSpeedFactor: 0.5,    // Velocidad de retirada (factor de bossEnterSpeed)
    bossExplosionFrequency: 10,  // Frecuencia de explosiones decorativas (en DT/frames)

    // BOSS 1 PATRÓN DE MOVIMIENTO Y DISPARO
    bossHorizontalSpeed: 1,       // <--- AJUSTADO
    bossHorizontalMin: 150,       // <--- AJUSTADO
    bossHorizontalMax: 850,       // <--- AJUSTADO
    
    // Configuración del Burst Fire
    bossBurstDelay: 120,          // 2 segundos (Delay entre ráfagas)
    bossBurstCount: 5,            // Número de disparos por ráfaga
    bossShotDelay: 8,             // Delay (frames) entre disparos dentro de la ráfaga
    
    boss1SweepSpeed: 3,     
    bossBulletSpeed: 8,     
    
    // Meteoritos
    meteorMinSize: 40,
    meteorMaxSize: 80,
    meteorMinSpeed: 1,
    meteorMaxSpeed: 3,
    meteorRotationSpeed: 2, 

    // CONFIGURACIÓN DE COLISIONES
    hitboxPlayerScale: 0.50, 
    hitboxEnemyScale: 0.65,  
    hitboxBulletScale: 0.40, 
    hitboxEnemyVulnerability: 0.50, 
    hitboxMeteorReduction: 5, 
    
    // CONFIGURACIÓN AVANZADA DEL HITBOX DEL BOSS:
    bossCollisionXScale: 0.20,    // 50% del ancho total (Más estrecho)
    bossCollisionYScale: 0.60,    // 60% del alto total (Más corto)
    bossCollisionYOffset: 120,    // Desplaza la hitbox 120px HACIÁ ARRIBA (lejos de las patas/fondo)

    // CONFIGURACIÓN MINI BOSSES (BOSS 4)
    miniBossHp: 5,           
    miniBossScale: 1.2,      // 120% del tamaño del jefe central
    miniBossFireRate: 30,    // Dispara cada 0.5s (muy frecuente)
    miniBossOffset: 150,     // Offset lateral desde el centro del Boss principal
    miniBossEnemyTypeIndex: 0, // Índice 0 = Ship2 (usa el sprite del Jefe 1)

    // --- PUNTUACIÓN ---
    scorePenalty: 5,         
    scoreReward: 10,
    
    // Curva de dificultad Power-Ups
    powerUpDuration: 1200,          
    powerUpOnScreenTime: 1200,      
    powerUpFallSpeed: 0.8,          
    powerUpStartLevel: 3,           
    powerUpBaseChance: 0.02,        
    powerUpLevelInc: 0.025,         
    powerUpMaxChance: 0.40,         
    powerUpSpawnCooldownTime: 300,  
    
    bgSpeed: 0.5, 
    fadeSpeed: 0.02,
    volume: 0.3,
    isMuted: false,     
    previousVolume: 0.3,
};

/**
 * ==========================================
 * 2. INICIALIZACIÓN
 * ==========================================
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.gameWidth;
canvas.height = CONFIG.gameHeight;

const scoreEl = document.getElementById('score-val');
const livesEl = document.getElementById('lives-val');
const uiLayer = document.getElementById('ui-layer'); 
const visualStick = document.getElementById('visual-stick');
const visualBtn = document.getElementById('visual-btn');

/**
 * 3. CARGA DE ASSETS
 */
const assets = {
    player: new Image(),
    meteor: new Image(), 
    explosion: [],
    exhaustNormal: [], 
    exhaustTurbo: [],  
    currentBg: new Image(),
    shotAnim: [],      
    shotImpact: [],    
    shotAsset: new Image(), 
    shot2Anim: [],
    shot2Asset: new Image(), 
    shot2Charging: new Image(),
    enemyShotAsset: new Image(),
    shield: new Image(),
    
    enemies: [
        { type: 'Ship2', sprite: new Image(), path: 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship2/Ship2.png', hp: 1, speed: 1.0 },
        { type: 'Ship3', sprite: new Image(), path: 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship3/Ship3.png', hp: 1, speed: 1.2, fireTimer: 180 }, 
        { type: 'Ship4', sprite: new Image(), path: 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship4/Ship4.png', hp: 2, speed: 0.8, fireTimer: 150 }, // <--- AÑADIDO fireTimer (Guided)
        { type: 'Ship5', sprite: new Image(), path: 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship5/Ship5.png', hp: 1, speed: 1.0, shoots: true, fireTimer: 120 }, // <--- AÑADIDO fireTimer
        { type: 'Ship6', sprite: new Image(), path: 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship6/Ship6.png', hp: 3, speed: 0.9, fireTimer: 90 }, // <--- AÑADIDO fireTimer
    ],
    
    sounds: {
        shoot1: new Audio('assets/sounds/shoot.mp3'),
        shoot2: new Audio('assets/sounds/shoot2.wav'),
        shoot3: new Audio('assets/sounds/shoot3.mp3'),
        explosion: new Audio('assets/sounds/explosion.wav'),
        gameover: new Audio('assets/sounds/gameover.wav'),
        music: new Audio('assets/sounds/bg_music.wav'),
        powerup: new Audio('assets/sounds/shoot3.mp3'),
        button: new Audio('assets/sounds/button.wav') 
    }
};

Object.values(assets.sounds).forEach(s => s.volume = CONFIG.volume);
assets.sounds.music.loop = true;

// RUTAS DE IMÁGENES
assets.player.src = 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship1/Ship1.png'; 
assets.meteor.src = 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Meteors/Meteor1.png';
assets.shotAsset.src = 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Shots/Shot1/shot1_asset.png';
assets.shot2Asset.src = 'assets/power_up/power_up.png';
assets.shot2Charging.src = 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Shots/Shot2/shot2_asset.png';

// Cargar Sprites de Enemigos
assets.enemies.forEach(e => e.sprite.src = e.path);

assets.enemyShotAsset.src = 'assets/assetsZIP/PNG_Parts&Spriter_Animation/Shots/Shot2/shot2_asset.png'; // <-- CARGA DE SPRITE

assets.shield.src = 'assets/shield.png'; // <--- Asignación de ruta aquí

for (let i = 1; i <= 4; i++) {
    const img = new Image();
    img.src = `assets/assetsZIP/PNG_Parts&Spriter_Animation/Shots/Shot1/shot1_${i}.png`;
    assets.shotAnim.push(img);
}
for (let i = 1; i <= 4; i++) {
    const img = new Image();
    img.src = `assets/assetsZIP/PNG_Parts&Spriter_Animation/Shots/Shot2/shot2_${i}.png`;
    assets.shot2Anim.push(img);
}
for (let i = 1; i <= 4; i++) {
    const img = new Image();
    img.src = `assets/assetsZIP/PNG_Parts&Spriter_Animation/Shots/Shot1/shot1_exp${i}.png`;
    assets.shotImpact.push(img);
}
for (let i = 1; i <= 5; i++) {
    const img = new Image();
    img.src = `assets/assetsZIP/PNG_Parts&Spriter_Animation/Explosions/Explosion1/Explosion1_${i}.png`;
    assets.explosion.push(img);
}
for (let i = 1; i <= 4; i++) {
    const img = new Image();
    img.src = `assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship1/Exhaust/Normal_flight/Exhaust3/exhaust${i}.png`;
    assets.exhaustNormal.push(img);
}
for (let i = 1; i <= 4; i++) {
    const img = new Image();
    img.src = `assets/assetsZIP/PNG_Parts&Spriter_Animation/Ship1/Exhaust/Normal_flight/Exhaust2/exhaust${i}.png`;
    assets.exhaustTurbo.push(img);
}

function loadLevelBackground(level) {
    const bgNum = ((level - 1) % 2) + 1; 
    const path = `assets/Background/Galaxies/Galaxy${bgNum}.png`;
    assets.currentBg.src = path;
}

// VARIABLES AUDIO UI
let volumeDisplayTimer = 0; 

function updateVolume(change) {
    if (CONFIG.isMuted && change > 0) {
        CONFIG.isMuted = false;
        CONFIG.volume = 0; 
    }
    if (CONFIG.isMuted && change < 0) return;

    CONFIG.volume += change;
    if (CONFIG.volume > 1) CONFIG.volume = 1;
    
    if (CONFIG.volume <= 0.05) { 
        CONFIG.volume = 0;
        CONFIG.isMuted = true;
        assets.sounds.music.pause();
    } else {
        CONFIG.isMuted = false;
        if (gameState === 'PLAYING' && assets.sounds.music.paused) {
            assets.sounds.music.play().catch(e => {});
        }
    }
    
    Object.values(assets.sounds).forEach(s => s.volume = CONFIG.volume);
    volumeDisplayTimer = 120; 
}

function playSound(type) {
    if (CONFIG.isMuted || CONFIG.volume <= 0) return;

    let sound;
    if (type === 'shoot') {
        const r = Math.random();
        if (r < 0.33) sound = assets.sounds.shoot1;
        else if (r < 0.66) sound = assets.sounds.shoot2;
        else sound = assets.sounds.shoot3;
    } else {
        sound = assets.sounds[type];
    }

    if (sound) {
        try {
            if (sound.readyState >= 2) { 
                const clone = sound.cloneNode();
                clone.volume = CONFIG.volume;
                
                const playPromise = clone.play();
                
                if (playPromise !== undefined) {
                    playPromise.catch(error => {
                    });
                }
            }
        } catch (e) {
            console.error("Error intentando reproducir sonido:", e);
        }
    }
}

/**
 * 4. SISTEMA DE PUNTUACIONES (Leaderboard)
 */
function getScores() {
    const s = localStorage.getItem('alienInvasionScores');
    return s ? JSON.parse(s) : [];
}

function saveScore(name, score) {
    const scores = getScores();
    scores.push({ name: name, score: score });
    scores.sort((a, b) => b.score - a.score); 
    const top10 = scores.slice(0, 10); 
    localStorage.setItem('alienInvasionScores', JSON.stringify(top10));
}

/**
 * 5. ESTADOS DEL JUEGO
 */
let gameState = 'MENU'; 

let blinkTimer = 0; 
let bgY = 0;
let fadeAlpha = 0;
let fadeState = 'NONE';
let nextLevelPending = false;

// Variables Menú
let menuSelection = 0; 
const menuOptions = ["PLAY GAME", "LEADERBOARD"];

// Variables Input Nombre
let inputName = "";

const game = {
    width: CONFIG.gameWidth,
    height: CONFIG.gameHeight,
    score: 0,
    lives: CONFIG.initialLives, 
    level: 1,
    unlockedEnemyTypes: 1 
};

const keys = { left: false, right: false, up: false, down: false, space: false };

const player = {
    x: 0, y: 0, 
    w: CONFIG.playerWidth, h: CONFIG.playerHeight, 
    speed: CONFIG.playerSpeed, 
    color: '#00ffcc',
    invulnerable: false,
    invulnerableTime: 0,
    blinkState: true,
    exhaustFrame: 0,
    exhaustTimer: 0,
    isChargingShot: false,
    powerUpType: 'NONE', 
    powerUpTimer: 0
};

const boss = {
    active: false,
    x: 0, y: 0,
    w: 0, h: 0,
    hp: 0,
    maxHp: 0,
    vy: 0,
    state: 'ENTERING', 
    sprite: null,
    type: 'Ship2',
    
    // VARIABLES DE PATRÓN DE DISPARO
    fireTimer: CONFIG.bossBurstDelay, 
    burstShotCounter: 0,
    burstDelayTimer: 0,
    sweepX: 0, 
    sweepDirection: 1, 
    
    // VARIABLES DE MOVIMIENTO
    vx: CONFIG.bossHorizontalSpeed,
    horizontalDirection: 1, 
    scoreTimer: 0,

    // --- CORRECCIÓN: AÑADIR ESTAS DOS LÍNEAS QUE FALTABAN ---
    miniBosses: [],       // <--- ESTO EVITA EL ERROR DEL FOREACH
    miniBossesAlive: 0,   // Variable auxiliar necesaria
    hasShield: false      // Variable auxiliar necesaria
};

let bullets = [];
let enemies = [];
let meteors = []; 
let explosions = []; 
let bulletImpacts = []; 
let powerUps = []; 
let powerUpSpawnCooldown = 0; 

let currentEnemySpeed = CONFIG.enemyBaseSpeed;
let currentVerticalSpeed = CONFIG.enemyVerticalSpeed;
let enemiesToSpawn = 0;
let spawnTimer = 0;

/**
 * 6. LÓGICA DEL JUEGO
 */

function updateUI() {
    scoreEl.innerText = game.score.toString().padStart(4, '0');
    livesEl.innerText = game.lives;
}

// Carga de fuente
async function loadGameFont() {
    const font = new FontFace('GamerFont', 'url(assets/fuentes/Viper.ttf)');
    await font.load();
    document.fonts.add(font);
    return font;
}

async function init() {
    try {
        await loadGameFont(); 
    } catch (e) {
        console.error("Fuente fallback.");
    }

    loadLevelBackground(1);
    setupInputs();
    setupTouchControls();
    
    gameState = 'MENU';
    uiLayer.style.display = 'none'; 
    
    gameLoop();
}

function enterInputNameState() {
    gameState = 'INPUT_NAME';
    inputName = "";
    playSound('button');
    uiLayer.style.display = 'none'; 
}

function enterLeaderboardState() {
    gameState = 'LEADERBOARD';
    uiLayer.style.display = 'none'; 
}

function startGame() {
    game.score = 0;
    game.lives = CONFIG.initialLives; 
    game.level = 1;
    game.unlockedEnemyTypes = 1; 
    updateUI();
    uiLayer.style.display = 'flex'; 
    
    bullets = []; explosions = []; bulletImpacts = []; meteors = []; powerUps = [];
    player.x = game.width / 2 - player.w / 2;
    player.y = game.height - player.h - 20; 
    
    player.invulnerable = false;
    player.invulnerableTime = 0;
    player.blinkState = true;
    player.isChargingShot = false;
    player.powerUpType = 'NONE';
    player.powerUpTimer = 0;
    powerUpSpawnCooldown = 0; 
    
    currentEnemySpeed = CONFIG.enemyBaseSpeed;
    currentVerticalSpeed = CONFIG.enemyVerticalSpeed;
    
    boss.active = false; 

    enemies = [];
    enemiesToSpawn = CONFIG.enemiesPerLevelBase; 
    spawnTimer = 0;

    loadLevelBackground(1);
    
    gameState = 'PLAYING';
    fadeState = 'FADE_IN';
    fadeAlpha = 1;

    if (!CONFIG.isMuted) {
        assets.sounds.music.currentTime = 0;
        assets.sounds.music.play().catch(e => {});
    }
}

function triggerNextLevel() {
    if (fadeState !== 'NONE') return;
    fadeState = 'FADE_OUT';
    nextLevelPending = true;
}

function nextLevel() {
    game.level++;
    bullets = []; bulletImpacts = []; meteors = []; enemies = []; 
    boss.active = false; 

    // Determinar qué enemigos están disponibles
    game.unlockedEnemyTypes = Math.min(assets.enemies.length, Math.ceil(game.level / CONFIG.bossWaveFrequency)); 

    // Determinar si es nivel de Boss
    if (game.level % CONFIG.bossWaveFrequency === 0) { 
        const bossEnemyIndex = Math.max(0, game.unlockedEnemyTypes - 1);
        spawnBoss(assets.enemies[bossEnemyIndex]);
        enemiesToSpawn = 0; 
    } else {
        // Nivel Normal
        currentEnemySpeed += CONFIG.levelSpeedInc; 
        currentVerticalSpeed += CONFIG.levelVerticalInc; 
        enemiesToSpawn = CONFIG.enemiesPerLevelBase + (game.level * CONFIG.enemiesIncPerLevel);
        spawnTimer = 0;
    }
    
    loadLevelBackground(game.level); 
    player.x = game.width / 2 - player.w / 2;
    player.y = game.height - player.h - 20;
}

function spawnBoss(enemyType) {
    boss.active = true;
    boss.sprite = enemyType.sprite;
    boss.type = enemyType.type;

    boss.w = CONFIG.enemyWidth * CONFIG.bossScale;
    boss.h = CONFIG.enemyHeight * CONFIG.bossScale;
    
    // Posición X inicial centrada en el rango de movimiento
    boss.x = (CONFIG.bossHorizontalMax + CONFIG.bossHorizontalMin) / 2 - (boss.w / 2);
    boss.y = -boss.h; 
    
    const bossLevelIndex = Math.ceil(game.level / CONFIG.bossWaveFrequency); 
    boss.maxHp = CONFIG.bossBaseHp + ((bossLevelIndex - 1) * CONFIG.bossHpInc);
    boss.hp = boss.maxHp;
    
    boss.vy = CONFIG.bossEnterSpeed;
    boss.state = 'ENTERING';
    
    // Inicialización de patrón de disparo
    boss.sweepX = boss.w * 0.2;
    boss.sweepDirection = 1;
    boss.fireTimer = CONFIG.bossBurstDelay; // Inicia el delay de 2s
    boss.burstShotCounter = 0;
    boss.burstDelayTimer = 0;
    boss.vx = CONFIG.bossHorizontalSpeed;
    boss.horizontalDirection = 1;

    if (boss.type === 'Ship5') {
        spawnMiniBosses();
    } else {
        boss.miniBosses = []; // Limpiar por si acaso
        boss.hasShield = false;
    }
}

function spawnMiniBosses() {
    boss.miniBosses = [];
    boss.miniBossesAlive = 0;
    boss.hasShield = true;
    
    // Configuración de tamaño
    const mw = CONFIG.enemyWidth * CONFIG.miniBossScale;
    const mh = CONFIG.enemyHeight * CONFIG.miniBossScale;
    
    // Definir 2 posiciones fijas: Esquina Superior Izquierda y Derecha
    // Dejamos un margen de 50px desde los bordes
    const positions = [
        { x: 50, y: 80 }, // Izquierda Arriba
        { x: CONFIG.gameWidth - 50 - mw, y: 80 } // Derecha Arriba
    ];

    // Usamos el sprite del Ship2 para los mini-jefes
    const miniSprite = assets.enemies[0].sprite; 

    positions.forEach(pos => {
        boss.miniBosses.push({
            x: pos.x,
            y: pos.y,
            w: mw,
            h: mh,
            hp: CONFIG.miniBossHp,
            sprite: miniSprite,
            active: true,
            
            // --- NUEVA LÓGICA DE RÁFAGAS ---
            burstCount: 3,         // Disparos por ráfaga
            burstTimer: 60 + Math.random() * 60, // Tiempo hasta la primera ráfaga (aleatorio inicial)
            isReloading: true      // Empieza esperando
        });
        boss.miniBossesAlive++;
    });
}

function bossFireShot() {
    // POSICIÓN CORREGIDA: 80px hacia arriba desde el borde inferior del sprite escalado.
    const fireOffsetFromBottom = 80; 
    
    // CALCULAR EL CENTRO DEL BOSS
    const bossCenterX = boss.x + boss.w / 2; // <-- Fuego siempre desde el centro X
    const startY = boss.y + boss.h - fireOffsetFromBottom; 

    // Balas Enemigas Simples (isEnemy: true)
    bullets.push({ 
        x: bossCenterX - CONFIG.enemyBulletSize / 2, // Centrado de la bala
        y: startY - CONFIG.enemyBulletSize / 2,
        w: CONFIG.enemyBulletSize, h: CONFIG.enemyBulletSize, 
        vx: 0, vy: CONFIG.bossBulletSpeed, active: true, 
        isEnemy: true,
        frame: 0,
        frameTimer: 0,
        spriteType: 'ship3Bullet' 
    });
    playSound('shoot1'); 
}

function enemyFireShot(enemy) {
    // ESTA ES LA FUNCIÓN GUIADA (TRACKING)
    const enemyCenterX = enemy.x + enemy.w / 2;
    const enemyCenterY = enemy.y + enemy.h / 2;
    const playerCenterX = player.x + player.w / 2;
    const playerCenterY = player.y + player.h / 2;

    const dx = playerCenterX - enemyCenterX;
    
    // 1. Calcular diferencia vertical (dy). CLAMP dy >= 0.
    let dy = playerCenterY - enemyCenterY;
    if (dy < 0) { // Si el jugador está arriba, forzamos la trayectoria horizontal
        dy = 0;
    }
    const distance = Math.hypot(dx, dy);

    if (distance === 0) return; // Evitar división por cero

    // 3. Normalizar vector y aplicar velocidad
    const vx = (dx / distance) * CONFIG.enemy3BulletSpeed; 
    const vy = (dy / distance) * CONFIG.enemy3BulletSpeed;

    // 4. Crear bala
    bullets.push({
        x: enemyCenterX - CONFIG.enemyBulletSize / 2, 
        y: enemyCenterY - CONFIG.enemyBulletSize / 2,
        w: CONFIG.enemyBulletSize, h: CONFIG.enemyBulletSize,
        vx: vx,
        vy: vy,
        active: true,
        isEnemy: true,
        frame: 0,
        frameTimer: 0,
        spriteType: 'ship3Bullet' 
    });
    playSound('shoot1'); 
}

function spawnOneEnemy() {
    // Escogemos un tipo de enemigo al azar de los desbloqueados
    const unlocked = assets.enemies.slice(0, game.unlockedEnemyTypes);
    const chosenType = unlocked[Math.floor(Math.random() * unlocked.length)];
    const stats = chosenType; 

    const startX = Math.random() * (game.width - CONFIG.enemyWidth);
    const startY = -CONFIG.enemyHeight;
    let horizontalFactor = 0.6 + Math.random() * 0.8; 
    let randomDir = Math.random() < 0.5 ? 1 : -1;
    let verticalFactor = 0.8 + Math.random() * 0.4;

    enemies.push({
        x: startX, y: startY, w: CONFIG.enemyWidth, h: CONFIG.enemyHeight, active: true,
        vx: currentEnemySpeed * horizontalFactor * randomDir * stats.speed, 
        vy: currentVerticalSpeed * verticalFactor,
        sprite: chosenType.sprite,
        type: chosenType.type,
        hp: stats.hp,
        fireTimer: stats.fireTimer || 0 // <--- CORREGIDO: Ahora copia el timer del Ship3
    });
}

function spawnMeteor() {
    let spawnRate = 0.0003 + (game.level * 0.0001); 
    if(Math.random() < spawnRate) {
        const size = CONFIG.meteorMinSize + Math.random() * CONFIG.meteorMaxSize; 
        meteors.push({
            x: Math.random() * (game.width - size),
            y: -size, w: size, h: size,
            speed: CONFIG.meteorMinSpeed + Math.random() * CONFIG.meteorMaxSpeed + (game.level * 0.05), 
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * CONFIG.meteorRotationSpeed 
        });
    }
}

function spawnPowerUp(x, y) {
    if (player.powerUpType !== 'NONE') return;
    if (powerUpSpawnCooldown > 0) return;
    if (game.level < CONFIG.powerUpStartLevel) return;

    let levelDiff = game.level - CONFIG.powerUpStartLevel;
    let currentChance = CONFIG.powerUpBaseChance + (levelDiff * CONFIG.powerUpLevelInc);
    if (currentChance > CONFIG.powerUpMaxChance) currentChance = CONFIG.powerUpMaxChance;

    if (Math.random() < currentChance) {
        const margin = 100;
        const randomTargetY = Math.random() * (game.height - (margin * 2)) + margin;

        powerUps.push({
            x: x, y: y, w: 40, h: 40,
            vy: CONFIG.powerUpFallSpeed, 
            timer: CONFIG.powerUpOnScreenTime, 
            visible: true,
            type: 'TRIPLE',
            targetY: randomTargetY 
        });
        powerUpSpawnCooldown = CONFIG.powerUpSpawnCooldownTime;
    }
}

function fireBullet() {
    // La bala se crea centrada horizontalmente
    const startX = player.x + player.w / 2 - CONFIG.bulletWidth / 2; 
    
    // Posición ajustada para que salgan justo delante de la nave (ejemplo: 40px por encima del centro de la nave)
    const startY = player.y - 40; // <-- AJUSTE CLAVE: Movido a -40 (ajustar si la nave es más alta)

    if (player.powerUpType === 'TRIPLE') {
        bullets.push({ x: startX, y: startY, w: CONFIG.bulletWidth, h: CONFIG.bulletHeight, vx: 0, vy: -CONFIG.bulletSpeed, active: true, frame: 0, frameTimer: 0, spriteType: 'shot2' });
        bullets.push({ x: startX, y: startY, w: CONFIG.bulletWidth, h: CONFIG.bulletHeight, vx: -CONFIG.bulletSpeed * 0.7, vy: -CONFIG.bulletSpeed * 0.7, active: true, frame: 0, frameTimer: 0, spriteType: 'shot2' });
        bullets.push({ x: startX, y: startY, w: CONFIG.bulletWidth, h: CONFIG.bulletHeight, vx: CONFIG.bulletSpeed * 0.7, vy: -CONFIG.bulletSpeed * 0.7, active: true, frame: 0, frameTimer: 0, spriteType: 'shot2' });
    } else {
        bullets.push({ x: startX, y: startY, w: CONFIG.bulletWidth, h: CONFIG.bulletHeight, vx: 0, vy: -CONFIG.bulletSpeed, active: true, frame: 0, frameTimer: 0, spriteType: 'shot1' });
    }
    playSound('shoot');
}

function spawnExplosion(x, y) {
    explosions.push({ x: x, y: y, frame: 0, timer: 0, speed: 5 });
    playSound('explosion');
}

function spawnBulletImpact(x, y) {
    bulletImpacts.push({ x: x, y: y, frame: 0, timer: 0, speed: 3 });
}

function hitPlayer() {
    if (player.invulnerable) return;
    game.lives--;
    if (game.lives < 0) game.lives = 0;
    updateUI();
    playSound('explosion');
    player.powerUpType = 'NONE';
    player.powerUpTimer = 0;

    if (game.lives === 0) { 
        gameState = 'GAMEOVER';
        uiLayer.style.display = 'none'; 
        spawnExplosion(player.x, player.y);
        assets.sounds.music.pause();
        playSound('gameover');
        saveScore(inputName || "UNK", game.score);
    } else {
        player.invulnerable = true;
        player.invulnerableTime = CONFIG.playerInvulnerableTime; 
    }
}

/**
 * ==========================================
 * SISTEMA AVANZADO DE COLISIONES
 * ==========================================
 */
function checkOverlap(r1, scale1, r2, scale2) {
    const w1 = r1.w * scale1;
    const h1 = r1.h * scale1;
    const w2 = r2.w * scale2;
    const h2 = r2.h * scale2;

    const x1 = r1.x + (r1.w - w1) / 2;
    const y1 = r1.y + (r1.h - h1) / 2;
    const x2 = r2.x + (r2.w - w2) / 2;
    const y2 = r2.y + (r2.h - h2) / 2;

    return (
        x1 < x2 + w2 &&
        x1 + w1 > x2 &&
        y1 < y2 + h2 &&
        y1 + h1 > y2
    );
}

/**
 * Comprueba colisión AABB entre dos rectángulos genéricos (sin escalado interno).
 */
function checkRectRect(r1, r2) {
    return (
        r1.x < r2.x + r2.w &&
        r1.x + r1.w > r2.x &&
        r1.y < r2.y + r2.h &&
        r1.y + r1.h > r2.y
    );
}

/**
 * Calcula el hitbox escalado y desplazado para el Boss usando los parámetros de CONFIG.
 */
function getBossHitbox() {
    const w = boss.w * CONFIG.bossCollisionXScale;
    const h = boss.h * CONFIG.bossCollisionYScale;
    
    // Posición X: Centrado dentro del ancho total del Boss
    const x = boss.x + (boss.w - w) / 2;
    
    // Posición Y: Posicionamos la caja y la movemos hacia arriba con el offset
    // Usamos 'boss.y' + 'boss.h' para referenciar el punto inferior del sprite grande, luego movemos hacia arriba.
    const y = boss.y + (boss.h - h) - CONFIG.bossCollisionYOffset;

    return { x: x, y: y, w: w, h: h };
}

function checkCircleCollision(obj1, obj2, reduceRadius) {
    const c1x = obj1.x + obj1.w / 2;
    const c1y = obj1.y + obj1.h / 2;
    const c2x = obj2.x + obj2.w / 2;
    const c2y = obj2.y + obj2.h / 2;

    const r1 = (obj1.w / 2) - reduceRadius;
    const r2 = (obj2.w / 2) - reduceRadius;

    const distance = Math.hypot(c1x - c2x, c1y - c2y);
    return distance < (r1 + r2);
}


function update(dt) {
    // 1. Fondo
    bgY += CONFIG.bgSpeed * dt;
    if (bgY > 10000) bgY = 0; 

    // 2. Efectos de transición
    if (fadeState === 'FADE_OUT') {
        fadeAlpha += CONFIG.fadeSpeed * dt; 
        if (fadeAlpha >= 1) {
            fadeAlpha = 1;
            if (nextLevelPending) {
                nextLevel();
                nextLevelPending = false;
                fadeState = 'FADE_IN';
            }
        }
    } else if (fadeState === 'FADE_IN') {
        fadeAlpha -= CONFIG.fadeSpeed * dt; 
        if (fadeAlpha <= 0) {
            fadeAlpha = 0;
            fadeState = 'NONE';
        }
    }
    
    // 3. Temporizadores
    if (volumeDisplayTimer > 0) volumeDisplayTimer -= dt; 
    if (powerUpSpawnCooldown > 0) powerUpSpawnCooldown -= dt;

    if (gameState !== 'PLAYING') return;

    // --- LÓGICA DE JUEGO ---
    spawnMeteor(); 

    // --- LOGICA DE BOSS ---
    if (boss.active) {
        if (boss.state === 'ENTERING') {
            boss.y += boss.vy * dt;
            const combatY = -boss.h / 2 + 50; 
            if (boss.y >= combatY) { 
                boss.y = combatY;
                boss.state = 'FIGHTING';
            }
        } else if (boss.state === 'FIGHTING') {
            
            if (boss.type === 'Ship2') { // PATRÓN SWEEPING ELIMINADO (Boss 1)
                // 1. Movimiento Horizontal del Boss
                boss.x += boss.vx * boss.horizontalDirection * dt;
                
                const bossMaxX = CONFIG.bossHorizontalMax - boss.w;
                const bossMinX = CONFIG.bossHorizontalMin;

                if (boss.x >= bossMaxX) {
                    boss.x = bossMaxX;
                    boss.horizontalDirection = -1; // Mover izquierda
                } else if (boss.x <= bossMinX) {
                    boss.x = bossMinX;
                    boss.horizontalDirection = 1; // Mover derecha
                }

                // 2. Patrón de Disparo (Centrado)
                if (boss.burstShotCounter > 0) {
                    boss.burstDelayTimer -= dt;
                    if (boss.burstDelayTimer <= 0) {
                        bossFireShot(); // LLAMADA CENTRADA
                        boss.burstShotCounter--;
                        boss.burstDelayTimer = CONFIG.bossShotDelay; 
                    }
                } else {
                    boss.fireTimer -= dt;
                    if (boss.fireTimer <= 0) {
                        boss.burstShotCounter = CONFIG.bossBurstCount;
                        boss.fireTimer = CONFIG.bossBurstDelay; 
                    }
                }
            } else if (boss.type === 'Ship3') { // PATRÓN GUIADO (Boss 2)
                boss.fireTimer -= dt;
                if (boss.fireTimer <= 0) {
                    bossFireShotGuided(); 
                    boss.fireTimer = CONFIG.bossBurstDelay; 
                }
            } else if (boss.type === 'Ship5' && boss.hasShield === false) { // Boss 4 DESPROTEGIDO
                // Movimiento horizontal Boss 4 cuando pierde escudo
                boss.x += boss.vx * boss.horizontalDirection * dt;
                const bossMaxX = CONFIG.bossHorizontalMax - boss.w;
                const bossMinX = CONFIG.bossHorizontalMin;

                if (boss.x >= bossMaxX) {
                    boss.x = bossMaxX;
                    boss.horizontalDirection = -1;
                } else if (boss.x <= bossMinX) {
                    boss.x = bossMinX;
                    boss.horizontalDirection = 1;
                }
                
                // Disparo de Boss 4 cuando pierde escudo (ej: Boss 2 logic)
                boss.fireTimer -= dt;
                if (boss.fireTimer <= 0) {
                    bossFireShotGuided(); 
                    boss.fireTimer = CONFIG.bossBurstDelay; 
                }
            }

        } else if (boss.state === 'EXPLODING') { // ESTADO: EXPLOSIONES EN EL SITIO
            boss.scoreTimer -= dt;
            
            if (boss.scoreTimer % CONFIG.bossExplosionFrequency < dt) { 
                 spawnExplosion(boss.x + Math.random() * boss.w * 0.8, boss.y + boss.h * 0.4 + Math.random() * boss.h * 0.4);
            }

            if (boss.scoreTimer <= 0) {
                boss.state = 'EXITING'; 
                boss.vy = -CONFIG.bossEnterSpeed * CONFIG.bossExitSpeedFactor;
            }
        } else if (boss.state === 'EXITING') { // ESTADO: RETIRADA
            boss.y += boss.vy * dt;
            
            if (Math.random() < 0.2 * dt) { 
                 spawnExplosion(
                    boss.x + Math.random() * boss.w, 
                    boss.y + Math.random() * boss.h * 0.6 + boss.h * 0.2 
                 );
            }

            if (boss.y < -boss.h) {
                boss.active = false;
                triggerNextLevel();
            }
        }
        
        // Colisión Jugador con Boss (Solo si es FIGHTING)
        if (!player.invulnerable && boss.state === 'FIGHTING') {
            if (checkOverlap(boss, 0.7, player, CONFIG.hitboxPlayerScale)) {
                hitPlayer();
                spawnExplosion(player.x, player.y);
            }
        }

    } else {
        // SOLO Spawneamos enemigos normales si NO hay boss
        if (enemiesToSpawn > 0) {
            spawnTimer -= dt;
            if (spawnTimer <= 0) {
                spawnOneEnemy();
                enemiesToSpawn--;
                let delay = Math.max(20, (CONFIG.enemySpawnInterval || 60) - (game.level * 2));
                spawnTimer = delay;
            }
        }
    }
    
    // --- MINI BOSS LOGIC (SHIP 5 ONLY) ---
    if (boss.miniBossesAlive > 0 || boss.hasShield) { 
        boss.miniBosses.forEach((mb, index) => {
            if (mb.hp <= 0) return; 

            // 1. MiniBoss Fire Logic (RÁFAGAS)
            if (mb.burstTimer > 0) {
                mb.burstTimer -= dt;
            } else {
                // Es hora de disparar
                miniBossFireShot(mb);
                
                // Reducimos balas restantes de la ráfaga
                mb.burstCount--;
                
                if (mb.burstCount > 0) {
                    // Aún quedan balas en la ráfaga: Espera corta (ej: 15 frames = 0.25s)
                    mb.burstTimer = 15; 
                } else {
                    // Ráfaga terminada: Recargar (Espera larga, ej: 120 frames = 2s)
                    mb.burstCount = 3;  // Reseteamos contador para la próxima
                    mb.burstTimer = 120 + Math.random() * 30; // Añadimos aleatoriedad para que no disparen sincronizados
                }
            }

            // 2. Collision MiniBoss vs Player (Si el jugador toca al mini-jefe, muere)
            if (!player.invulnerable && checkOverlap(mb, 0.7, player, CONFIG.hitboxPlayerScale)) {
                hitPlayer();
                spawnExplosion(player.x, player.y);
                mb.hp = 0; 
                boss.miniBossesAlive--;
            }
        });

        // 3. SHIELD DESTRUCTION CHECK
        if (boss.active && boss.type === 'Ship5' && boss.hasShield && boss.miniBossesAlive === 0) { 
            boss.hasShield = false;
            playSound('powerup'); 
            spawnExplosion(boss.x + boss.w / 2, boss.y + boss.h / 2);
        }
    }
    
    // [ ... resto de la lógica de jugador, enemigos, balas, power-ups ... ]
    player.exhaustTimer += dt;
    if (player.exhaustTimer > CONFIG.exhaustAnimSpeed) {
        player.exhaustFrame++;
        if (player.exhaustFrame >= assets.exhaustNormal.length) player.exhaustFrame = 0; 
        player.exhaustTimer = 0;
    }

    if (player.invulnerable) {
        player.invulnerableTime -= dt;
        if (Math.floor(player.invulnerableTime / CONFIG.playerBlinkSpeed) % 2 === 0) {
            player.blinkState = true;
        } else {
            player.blinkState = false;
        }
        if (player.invulnerableTime <= 0) {
            player.invulnerable = false;
            player.blinkState = true; 
        }
    }
    
    if (player.powerUpType !== 'NONE') {
        player.powerUpTimer -= dt;
        if (player.powerUpTimer <= 0) player.powerUpType = 'NONE'; 
    }

    if (keys.left && player.x > 0) player.x -= player.speed * dt;
    if (keys.right && player.x + player.w < game.width) player.x += player.speed * dt;
    if (keys.up && player.y > 0) player.y -= player.speed * dt;
    if (keys.down && player.y + player.h < game.height) player.y += player.speed * dt;

    // Actualizar Balas
    bullets.forEach(b => {
        b.x += b.vx * dt; 
        b.y += b.vy * dt; 
        b.frameTimer += dt;
        if (b.frameTimer > CONFIG.bulletAnimSpeed) { 
            b.frame++;
            let animLength = (b.spriteType === 'shot2') ? assets.shot2Anim.length : assets.shotAnim.length;
            if (b.frame >= animLength) b.frame = 0;
            b.frameTimer = 0;
        }
    });
    
    // --- LÓGICA DE CANCELACIÓN DE BALAS Y COLISIÓN DE BALAS ENEMIGAS ---
    const enemyBullets = bullets.filter(b => b.active && b.isEnemy);
    const playerBullets = bullets.filter(b => b.active && !b.isEnemy);

    // 1. CANCELACIÓN BALA JUGADOR vs BALA ENEMIGA
    playerBullets.forEach(pb => {
        enemyBullets.forEach(eb => {
            if (pb.active && eb.active && checkOverlap(pb, 1.0, eb, 1.0)) {
                pb.active = false;
                eb.active = false;
                spawnBulletImpact(pb.x, pb.y);
            }
        });
    });

    // 2. COLISIÓN BALA ENEMIGA vs JUGADOR
    enemyBullets.forEach(eb => {
        if (eb.active && !player.invulnerable && checkOverlap(eb, 1.0, player, CONFIG.hitboxPlayerScale)) {
            eb.active = false;
            hitPlayer();
        }
    });
    
    // Filtramos las balas que salieron de pantalla o se cancelaron
    bullets = bullets.filter(b => b.y > -50 && b.y < game.height && b.x > -50 && b.x < game.width && b.active);

    powerUps.forEach(p => {
        if (p.y < p.targetY) p.y += p.vy * dt;
        p.timer -= dt;
        if (p.timer < 360) { 
            let blinkSpeed = 30; 
            if (p.timer < 240) blinkSpeed = 20; 
            if (p.timer < 120) blinkSpeed = 10; 
            if (p.timer < 60) blinkSpeed = 5;   
            p.visible = Math.floor(p.timer / blinkSpeed) % 2 === 0;
        } else {
            p.visible = true;
        }

        if (p.visible && checkOverlap(p, 1.0, player, 1.0)) {
            player.powerUpType = 'TRIPLE';
            player.powerUpTimer = CONFIG.powerUpDuration; 
            playSound('powerup'); 
            p.active = false; 
            game.score += 50; 
            updateUI();
        }
    });
    powerUps = powerUps.filter(p => p.timer > 0 && p.active !== false);

    meteors.forEach(m => {
        m.y += m.speed * dt;
        m.rotation += m.rotationSpeed * dt; 
        
        if (!player.invulnerable) {
            if (checkCircleCollision(m, player, CONFIG.hitboxMeteorReduction)) {
                hitPlayer();
                spawnExplosion(player.x, player.y);
            }
        }
    });
    meteors = meteors.filter(m => m.y < game.height + 100);

    // Actualizar Enemigos Normales
    let activeEnemies = 0;
    enemies.forEach(e => {
        if (!e.active) return;
        activeEnemies++;
        e.x += e.vx * dt; 
        e.y += e.vy * dt; 
        if (Math.random() < 0.005 * dt) e.vx *= -1; 
        
        if (e.x + e.w > game.width) { e.x = game.width - e.w; e.vx *= -1; } 
        else if (e.x < 0) { e.x = 0; e.vx *= -1; }
        
        if (e.y > game.height) { 
            game.score -= CONFIG.scorePenalty; 
            if (game.score < 0) game.score = 0; 
            updateUI();
            e.y = -e.h - (Math.random() * 200); 
            e.x = Math.random() * (game.width - e.w); 
            e.vy += 0.1; 
        }

        if (!player.invulnerable) {
            if (e.y + e.h > 0) { 
                if (checkOverlap(e, CONFIG.hitboxEnemyScale, player, CONFIG.hitboxPlayerScale)) {
                    hitPlayer();
                    spawnExplosion(e.x, e.y); 
                    e.y = -e.h - (Math.random() * 200);
                    e.x = Math.random() * (game.width - e.w);
                }
            }
        }
        
        // --- Lógica de disparo para Ship3 (Straight) y Ship4 (Guided) ---
        if (e.active && e.fireTimer) {
            e.fireTimer -= dt;
            if (e.fireTimer <= 0) {
                if (e.type === 'Ship3') {
                    enemyFireShotStraight(e); // Ship3: Disparo Recto
                } else if (e.type === 'Ship4') {
                    enemyFireShot(e); // Ship4: Disparo Guiado
                }
                e.fireTimer = CONFIG.enemy3FireRate;
            }
        }
        // --- Fin Lógica de disparo ---

    });

    // Checkear fin de nivel (Solo si no hay boss y no hay enemigos)
    if (!boss.active && activeEnemies === 0 && enemiesToSpawn === 0 && fadeState === 'NONE') {
        triggerNextLevel();
    }

    explosions.forEach(exp => {
        exp.timer += dt;
        if (exp.timer >= exp.speed) { exp.frame++; exp.timer = 0; }
    });
    explosions = explosions.filter(exp => exp.frame < assets.explosion.length);

    bulletImpacts.forEach(imp => {
        imp.timer += dt;
        if (imp.timer >= imp.speed) { imp.frame++; imp.timer = 0; }
    });
    bulletImpacts = bulletImpacts.filter(imp => imp.frame < assets.shotImpact.length);

    // COLISIONES DE BALAS JUGADOR CONTRA ENEMIGOS/BOSS
    const bossHitbox = getBossHitbox();

    playerBullets.forEach(pb => {
        // 1. Bala vs Boss
        if (boss.active && pb.active && boss.y > -boss.h + 50) { 
            
            if (boss.state === 'ENTERING' || boss.state === 'EXITING') {
                return; 
            }
            
            // --- SHIELD CHECK (BOSS 4 / SHIP5) ---
            if (boss.type === 'Ship5' && boss.hasShield) { 
                // Calculamos el radio del escudo (basado en el tamaño de dibujo que pusimos en draw)
                const shieldRadius = (Math.max(boss.w, boss.h) * 1.3) / 2;
                const bossCenterX = boss.x + boss.w / 2;
                const bossCenterY = boss.y + boss.h / 2;
                
                // Distancia entre la bala y el centro del escudo
                const dist = Math.hypot(pb.x - bossCenterX, pb.y - bossCenterY);

                // Solo impacta si la distancia es menor al radio del escudo
                if (dist < shieldRadius) {
                    pb.active = false;
                    spawnBulletImpact(pb.x, pb.y);
                    return; // Detenemos aquí para que no compruebe colisión con el cuerpo del boss
                }
            }
            
            // Verificamos si la bala golpea la HITBOX personalizada del Boss
            if (checkRectRect(pb, bossHitbox)) { 
                pb.active = false;
                spawnBulletImpact(pb.x, pb.y);
                
                // Solo resta HP si está en FIGHTING
                if (boss.state === 'FIGHTING') {
                    boss.hp--;
                }
                
                if (boss.hp <= 0 && boss.state === 'FIGHTING') {
                    // INICIO DE ESCENA DE EXPLOSIÓN
                    boss.state = 'EXPLODING'; 
                    boss.vy = 0; 
                    boss.vx = 0; 
                    boss.scoreTimer = CONFIG.bossExplosionDuration; 
                    
                    game.score += 5000; 
                    updateUI();
                    
                    for(let i=0; i<5; i++) {
                        setTimeout(() => {
                            spawnExplosion(boss.x + Math.random()*boss.w, boss.y + boss.h - 50 + Math.random()*50);
                        }, i * 100);
                    }
                    playSound('explosion');
                }
            }
            
            if (!pb.active) return;
        }

        if (boss.miniBosses && boss.miniBosses.length > 0) { // Solo entramos si la lista existe
            boss.miniBosses.forEach((mb, index) => {
                if (mb.hp <= 0) return; 
    
                if (pb.active && checkOverlap(pb, CONFIG.hitboxBulletScale, mb, 0.5)) { 
                    pb.active = false;
                    spawnBulletImpact(pb.x, pb.y);
                    mb.hp--;
                    
                    if (mb.hp <= 0) {
                        spawnExplosion(mb.x, mb.y);
                        boss.miniBossesAlive--;
                    }
                }
            });
        }
        
        // 3. Bala vs Enemigos Normales
        enemies.forEach(e => {
            if (!e.active || e.isSpawning) return;
            
            // APLICAMOS LA LÓGICA DE COLISIÓN DE BALA A ENEMIGOS AQUÍ
            if (pb.active && e.hp > 0 && checkOverlap(pb, CONFIG.hitboxBulletScale, e, CONFIG.hitboxEnemyVulnerability)) {
                pb.active = false;
                spawnBulletImpact(pb.x, pb.y);
                e.hp--;
                
                if (e.hp <= 0) {
                    e.active = false;
                    game.score += CONFIG.scoreReward;
                    updateUI();
                    spawnExplosion(e.x, e.y); 
                    spawnPowerUp(e.x, e.y);
                }
            }
        });
    });
}

function drawRotated(img, x, y, w, h, degrees) {
    if (!img || !img.complete || img.naturalWidth === 0) {
        return; 
    }

    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(degrees * Math.PI / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
}

function drawExhaust(x, y, w, h) {
    let arr = assets.exhaustNormal;
    if (keys.up) arr = assets.exhaustTurbo;
    const img = arr[player.exhaustFrame];
    if (img && img.complete) {
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(-90 * Math.PI / 180);
        ctx.drawImage(img, -w - 5, -h / 2 + 8, w / 1.5, h / 1.5); 
        ctx.restore();
    }
}

function drawBackground() {
    if (assets.currentBg.complete) {
        const scale = game.width / assets.currentBg.naturalWidth;
        const imgHeight = assets.currentBg.naturalHeight * scale;
        const scrollY = bgY % imgHeight;
        ctx.drawImage(assets.currentBg, 0, scrollY, game.width, imgHeight);
        ctx.drawImage(assets.currentBg, 0, scrollY - imgHeight, game.width, imgHeight);
        if (imgHeight < game.height) ctx.drawImage(assets.currentBg, 0, scrollY + imgHeight, game.width, imgHeight);
    } else {
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, game.width, game.height);
    }
}

function drawNeonText(text, x, y, fontSize, color, align = 'center') {
    ctx.save();
    ctx.font = `${fontSize}px "GamerFont", monospace`;
    ctx.textAlign = align;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15; 
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff'; 
    ctx.fillText(text, x, y);
    ctx.restore();
}

function drawVolumeOSD() {
    const bars = 10;
    const blockW = 20;
    const blockH = 40;
    const gap = 5;
    const totalW = (blockW + gap) * bars;
    const startX = (game.width - totalW) / 2;
    
    // --- REVERTIDO: Vuelve a estar abajo ---
    const startY = game.height - 100;
    // ---------------------------------------

    ctx.save();
    drawNeonText("VOLUME", game.width / 2, startY - 15, 25, "#00ff00");
    for (let i = 0; i < bars; i++) {
        if (i < Math.round(CONFIG.volume * 10)) {
            ctx.fillStyle = "#00ff00";
            ctx.shadowColor = "#00ff00";
            ctx.shadowBlur = 15;
            ctx.fillRect(startX + i * (blockW + gap), startY, blockW, blockH);
        } else {
            ctx.shadowBlur = 0;
            ctx.strokeStyle = "#005500";
            ctx.lineWidth = 2;
            ctx.strokeRect(startX + i * (blockW + gap), startY, blockW, blockH);
        }
    }
    ctx.restore();
}

function drawBossHealthBar() {
    if (!boss.active) return;
    const barW = 600;
    const barH = 20;
    const x = (game.width - barW) / 2;
    const y = 80; 

    const pct = Math.max(0, boss.hp / boss.maxHp);

    ctx.save();
    // Fondo barra
    ctx.fillStyle = "#550000";
    ctx.fillRect(x, y, barW, barH);
    // Vida actual
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(x, y, barW * pct, barH);
    // Borde
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, barW, barH);
    
    drawNeonText("BOSS: " + boss.type, game.width/2, y - 5, 20, "#ff0000");
    ctx.restore();
}

// --- PANTALLAS DE INTERFAZ ---

function drawMenu() {
    drawNeonText("ALIEN INVASION", game.width/2, game.height/2 - 100, 70, "#39ff14");
    
    // Opciones del menú
    menuOptions.forEach((opt, index) => {
        let color = (index === menuSelection) ? "#ffff00" : "#555555";
        let prefix = (index === menuSelection) ? "> " : "  ";
        drawNeonText(prefix + opt, game.width/2, game.height/2 + 20 + (index * 60), 40, color);
    });
}

function drawLeaderboard() {
    drawNeonText("HIGH SCORES", game.width/2, 160, 50, "#00ffff");
    
    const scores = getScores();
    if (scores.length === 0) {
        drawNeonText("NO SCORES YET", game.width/2, game.height/2, 30, "#aaaaaa");
    } else {
        scores.forEach((s, i) => {
            const y = 230 + (i * 40); 
            drawNeonText(`${i+1}. ${s.name}`, game.width/2 - 150, y, 30, "#ffffff", "left");
            drawNeonText(`${s.score}`, game.width/2 + 150, y, 30, "#ff00ff", "right");
        });
    }
    
    drawNeonText("PRESS FIRE TO RETURN", game.width/2, game.height - 50, 25, "#ffff00");
}

function drawInputName() {
    drawNeonText("ENTER YOUR INITIALS", game.width/2, game.height/2 - 50, 40, "#39ff14");
    
    // Dibujar nombre con cursor
    blinkTimer++;
    let cursor = (Math.floor(blinkTimer / 30) % 2 === 0) ? "_" : " ";
    if (inputName.length >= 3) cursor = "";
    
    drawNeonText(inputName + cursor, game.width/2, game.height/2 + 50, 60, "#ffffff");
    
    // --- CAMBIO: Subido a -200 para dejar sitio al volumen abajo ---
    drawNeonText("PRESS SPACE TO START", game.width/2, game.height - 200, 25, "#aaaaaa");
    // ---------------------------------------------------------------
}

function drawGameOverScreen() {
    drawNeonText("GAME OVER", game.width/2, game.height/2 - 40, 90, "#ff0033");
    drawNeonText("FINAL SCORE: " + game.score.toString().padStart(4, '0'), game.width/2, game.height/2 + 50, 40, "#00ffff");
    
    blinkTimer++;
    if (Math.floor(blinkTimer / 40) % 2 === 0) {
        drawNeonText("PRESS FIRE TO MENU", game.width/2, game.height/2 + 120, 30, "#ffff00");
    }
}

function draw() {
    ctx.clearRect(0, 0, game.width, game.height);
    drawBackground();

    if (volumeDisplayTimer > 0) drawVolumeOSD();

    // DIBUJAR SEGÚN EL ESTADO
    if (gameState === 'MENU') {
        drawMenu();
    } 
    else if (gameState === 'LEADERBOARD') {
        drawLeaderboard();
    }
    else if (gameState === 'INPUT_NAME') {
        drawInputName();
    }
    else if (gameState === 'GAMEOVER') {
        drawGameOverScreen();
    }
    else if (gameState === 'PLAYING') {
        // JUEGO PRINCIPAL
        if (!player.invulnerable || player.blinkState) {
            drawExhaust(player.x, player.y, player.w, player.h);
            if (assets.player.complete) drawRotated(assets.player, player.x, player.y, player.w, player.h, -90);
            
            if (player.isChargingShot) {
                let chargeImg = assets.shotAsset; 
                if (player.powerUpType === 'TRIPLE' && assets.shot2Charging.complete) chargeImg = assets.shot2Charging; 
                if (chargeImg.complete) drawRotated(chargeImg, player.x + player.w / 2 - 16, player.y - 20, 32, 32, -90);
            }
        }

        // DIBUJAR BOSS SI ESTÁ ACTIVO
if (boss.active) {
    // 1. Dibujar Sprite del Boss Principal
    if (boss.sprite && boss.sprite.complete) {
        drawRotated(boss.sprite, boss.x, boss.y, boss.w, boss.h, 270); 
    }

    // 2. NUEVO: DIBUJAR EL ESCUDO (Si está activo)
    if (boss.hasShield && assets.shield.complete) {
        const shieldSize = Math.max(boss.w, boss.h) * 1.3; // Un poco más grande que el boss
        const centerX = boss.x + boss.w / 2;
        const centerY = boss.y + boss.h / 2;
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(Date.now() / 500); // Efecto de rotación lenta
        ctx.drawImage(assets.shield, -shieldSize / 2, -shieldSize / 2, shieldSize, shieldSize);
        ctx.restore();
    }

    // 3. NUEVO: DIBUJAR LOS MINI BOSSES
    if (boss.miniBosses && boss.miniBosses.length > 0) {
        boss.miniBosses.forEach(mb => {
            if (mb.hp > 0 && mb.sprite && mb.sprite.complete) {
                // Dibujamos los mini bosses rotados 90 grados (mirando abajo)
                drawRotated(mb.sprite, mb.x, mb.y, mb.w, mb.h, 90); 
                
                // Opcional: Una pequeña barra de vida encima de cada mini boss
                /*
                ctx.fillStyle = 'red';
                ctx.fillRect(mb.x, mb.y - 10, mb.w, 5);
                ctx.fillStyle = '#00ff00';
                ctx.fillRect(mb.x, mb.y - 10, mb.w * (mb.hp / CONFIG.miniBossHp), 5);
                */
            }
        });
    }

    drawBossHealthBar();
}

        // DIBUJAR ENEMIGOS NORMALES
        enemies.forEach(e => { 
            if (e.active && !e.isSpawning && e.sprite && e.sprite.complete) {
                drawRotated(e.sprite, e.x, e.y, e.w, e.h, 90); 
            }
        });
        
        meteors.forEach(m => { drawRotated(assets.meteor, m.x, m.y, m.w, m.h, m.rotation); });
        
        powerUps.forEach(p => {
            if (p.visible) {
                if (assets.shot2Asset.complete) ctx.drawImage(assets.shot2Asset, p.x, p.y, p.w, p.h);
                else { ctx.fillStyle = 'red'; ctx.fillRect(p.x, p.y, p.w, p.h); }
            }
        });

        bullets.forEach(b => { 
            // Dibujado de balas
            if (b.isEnemy) {
                const currentFrame = assets.shot2Anim[b.frame]; 
                
                if (currentFrame && currentFrame.complete) {
                     // Calcula el ángulo de movimiento
                     const angleRad = Math.atan2(b.vy, b.vx); 
                     const angleDeg = angleRad * (180 / Math.PI); 
                     
                     // Se añade 180 grados para orientar la bala correctamente (hacia abajo)
                     drawRotated(currentFrame, b.x, b.y, b.w, b.h, angleDeg + 180); // <--- ROTACIÓN CORREGIDA
                } else {
                    // Fallback 
                    ctx.fillStyle = '#FF00FF'; 
                    ctx.fillRect(b.x, b.y, b.w, b.h);
                }
            } else {
                // Balas Jugador
                const anim = (b.spriteType === 'shot2') ? assets.shot2Anim : assets.shotAnim;
                let angle = -90;
                if (b.vx < 0) angle = -135;
                if (b.vx > 0) angle = -45;
                if (anim[b.frame]) drawRotated(anim[b.frame], b.x, b.y, b.w, b.h, angle); 
            }
        });

        explosions.forEach(exp => { ctx.drawImage(assets.explosion[exp.frame], exp.x, exp.y, 80, 80); });
        bulletImpacts.forEach(imp => { ctx.drawImage(assets.shotImpact[imp.frame], imp.x - 4, imp.y - 4, 40, 40); });
        
        drawNeonText("WAVE " + game.level, game.width / 2, 50, 25, "#ffffff", "center");

        if (player.powerUpType === 'TRIPLE') {
            const barWidth = 200; const barHeight = 10;
            const pct = player.powerUpTimer / CONFIG.powerUpDuration;
            const barX = game.width / 2 - barWidth / 2; const barY = game.height - 30;
            ctx.fillStyle = '#333'; ctx.fillRect(barX, barY, barWidth, barHeight);
            ctx.fillStyle = '#ff0033'; ctx.fillRect(barX, barY, barWidth * pct, barHeight);
            ctx.strokeStyle = '#fff'; ctx.strokeRect(barX, barY, barWidth, barHeight);
            drawNeonText("TRIPLE SHOT", game.width / 2, barY - 10, 15, "#ff0033");
        }
    }

    if (CONFIG.isMuted) drawNeonText("MUTE", game.width - 60, game.height - 30, 20, "#ff0000");
    drawFade();
}

function drawFade() {
    if (fadeAlpha > 0) {
        ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
        ctx.fillRect(0, 0, game.width, game.height);
    }
}

function setupInputs() {
    window.addEventListener('keydown', (e) => {
        // Control de volumen global
        if (e.key === ',' || e.code === 'Comma') updateVolume(-0.1);
        if (e.key === '.' || e.code === 'Period') updateVolume(0.1);

        // --- MENÚ PRINCIPAL ---
        if (gameState === 'MENU') {
            if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') {
                menuSelection = 0; 
                playSound('button');
            }
            if (e.code === 'ArrowDown' || e.code === 'ArrowRight') {
                menuSelection = 1; 
                playSound('button');
            }
            // Aceptar con ESPACIO o ENTER
            if (e.code === 'Space' || e.code === 'Enter') {
                playSound('button');
                if (menuSelection === 0) enterInputNameState(); 
                else enterLeaderboardState();
            }
            return;
        }

        // --- LEADERBOARD ---
        if (gameState === 'LEADERBOARD') {
            if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
                playSound('button');
                gameState = 'MENU';
            }
            return;
        }

        // --- INPUT NAME (Poner nombre) ---
        if (gameState === 'INPUT_NAME') {
            if (e.code === 'Backspace') {
                if (inputName.length > 0) {
                    inputName = inputName.slice(0, -1);
                    playSound('button');
                }
                return;
            }
            
            // --- CAMBIO: AHORA ACEPTA ESPACIO O ENTER ---
            if (e.code === 'Enter' || e.code === 'Space') {
                if (inputName.length > 0) { // Obliga a poner al menos 1 letra
                    playSound('button');
                    startGame(); 
                }
                return;
            }
            
            // Escribir letras (Espacio no escribe, porque lo atrapamos arriba)
            if (inputName.length < 3 && e.key.length === 1) {
                const char = e.key.toUpperCase();
                // El regex ya evita símbolos raros, solo letras y números
                if (/[A-Z0-9]/.test(char)) {
                    inputName += char;
                    playSound('button');
                }
            }
            return;
        }

        // --- GAME OVER ---
        if (gameState === 'GAMEOVER') {
            if (e.code === 'Space' || e.code === 'Enter') {
                playSound('button');
                gameState = 'MENU'; 
            }
            return;
        }

        // --- JUGANDO ---
        if (gameState === 'PLAYING') {
            if (e.code === 'ArrowLeft') keys.left = true;
            if (e.code === 'ArrowRight') keys.right = true;
            if (e.code === 'ArrowUp') keys.up = true;
            if (e.code === 'ArrowDown') keys.down = true;
            if (e.code === 'Space') { player.isChargingShot = true; keys.space = true; }
        }
    });

    window.addEventListener('keyup', (e) => {
        if (gameState !== 'PLAYING') return;
        if (e.code === 'ArrowLeft') keys.left = false;
        if (e.code === 'ArrowRight') keys.right = false;
        if (e.code === 'ArrowUp') keys.up = false;
        if (e.code === 'ArrowDown') keys.down = false;
        if (e.code === 'Space') { if (player.isChargingShot) { fireBullet(); player.isChargingShot = false; } keys.space = false; }
    });
}

function setupTouchControls() {
    if(visualBtn) {
        visualBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (gameState === 'MENU') {
                playSound('button');
                if (menuSelection === 0) enterInputNameState(); 
                else enterLeaderboardState();
            }
            else if (gameState === 'LEADERBOARD' || gameState === 'GAMEOVER') {
                playSound('button');
                gameState = 'MENU';
            }
            else if (gameState === 'INPUT_NAME') {
                if(inputName.length === 0) inputName = "AAA";
                startGame();
            }
            else if (gameState === 'PLAYING') {
                player.isChargingShot = true; keys.space = true; 
            }
        });
        visualBtn.addEventListener('pointerup', () => {
            if (gameState === 'PLAYING' && player.isChargingShot) { fireBullet(); player.isChargingShot = false; }
            keys.space = false;
        });
    }
    if(visualStick) {
        visualStick.addEventListener('pointerdown', (e) => {
            if (gameState === 'MENU') {
                const rect = visualStick.getBoundingClientRect();
                const cy = rect.height / 2;
                const ty = (e.clientY - rect.top) - cy;
                if (Math.abs(ty) > 10) {
                    menuSelection = (menuSelection === 0) ? 1 : 0;
                    playSound('button');
                }
            } else if (gameState === 'PLAYING') {
                const rect = visualStick.getBoundingClientRect();
                const cx = rect.width / 2; const cy = rect.height / 2;
                const tx = (e.clientX - rect.left) - cx;
                const ty = (e.clientY - rect.top) - cy;
                keys.left = false; keys.right = false; keys.up = false; keys.down = false;
                if (tx < -10) keys.left = true; if (tx > 10) keys.right = true;
                if (ty < -10) keys.up = true; if (ty > 10) keys.down = true;
            }
        });
        window.addEventListener('pointerup', () => { keys.left=false; keys.right=false; keys.up=false; keys.down=false; });
    }
}

let lastTime = 0;

function gameLoop(timestamp) {
    if (timestamp === undefined) {
        requestAnimationFrame(gameLoop);
        return;
    }

    if (!lastTime) lastTime = timestamp;

    const elapsed = timestamp - lastTime;
    lastTime = timestamp;

    let dt = elapsed / 16.666;
    if (dt > 3) dt = 3; 

    update(dt);
    draw();
    
    requestAnimationFrame(gameLoop);
}

function enemyFireShotStraight(enemy) {
    const enemyCenterX = enemy.x + enemy.w / 2;
    const enemyCenterY = enemy.y + enemy.h / 2;

    // Disparo recto hacia abajo (VY positivo, VX cero)
    const vx = 0;
    const vy = CONFIG.enemyStraightBulletSpeed; 

    bullets.push({
        x: enemyCenterX - CONFIG.enemyBulletSize / 2, 
        y: enemyCenterY - CONFIG.enemyBulletSize / 2,
        w: CONFIG.enemyBulletSize, h: CONFIG.enemyBulletSize,
        vx: vx,
        vy: vy,
        active: true,
        isEnemy: true,
        frame: 0,
        frameTimer: 0,
        spriteType: 'ship3Bullet' 
    });
    playSound('shoot1'); 
}

function bossFireShotGuided() {
    // 1. Calcular centros
    const bossCenterX = boss.x + boss.w / 2;
    const bossCenterY = boss.y + boss.h / 2;
    const playerCenterX = player.x + player.w / 2;
    const playerCenterY = player.y + player.h / 2;

    // 2. Calcular diferencia vertical (dy). CLAMP dy >= 0.
    let dy = playerCenterY - bossCenterY;
    if (dy < 0) { // Si el jugador está arriba, forzamos la trayectoria horizontal (dy=0)
        dy = 0;
    }
    const dx = playerCenterX - bossCenterX;
    const distance = Math.hypot(dx, dy);

    if (distance === 0) return; // Evitar división por cero

    // 3. Normalizar vector y aplicar velocidad
    const vx = (dx / distance) * CONFIG.bossBulletSpeed;
    const vy = (dy / distance) * CONFIG.bossBulletSpeed;

    // 4. Crear bala
    const fireOffsetFromBottom = 80; 
    const startY = boss.y + boss.h - fireOffsetFromBottom; 

    bullets.push({ 
        x: bossCenterX - CONFIG.enemyBulletSize / 2, 
        y: startY - CONFIG.enemyBulletSize / 2,
        w: CONFIG.enemyBulletSize, h: CONFIG.enemyBulletSize, 
        vx: vx, 
        vy: vy, 
        active: true, 
        isEnemy: true, 
        frame: 0,
        frameTimer: 0,
        spriteType: 'ship3Bullet' 
    });
    playSound('shoot1'); 
}

function miniBossFireShot(mb) {
    // 1. Calcular el centro del Mini Boss
    const mbCenterX = mb.x + mb.w / 2;
    const mbCenterY = mb.y + mb.h / 2;
    
    // 2. Calcular el centro del Jugador
    const playerCenterX = player.x + player.w / 2;
    const playerCenterY = player.y + player.h / 2;

    // 3. Calcular vector de dirección hacia el jugador
    const dx = playerCenterX - mbCenterX;
    const dy = playerCenterY - mbCenterY;
    const distance = Math.hypot(dx, dy);

    if (distance === 0) return;

    // 4. Calcular velocidades (Usamos una velocidad un poco menor para que sean esquivables)
    const speed = 4; // Puedes ajustar esto si son muy rápidas
    const vx = (dx / distance) * speed;
    const vy = (dy / distance) * speed;

    // 5. Crear la bala
    bullets.push({ 
        x: mbCenterX - 10, // Ajuste para centrar bala pequeña
        y: mbCenterY - 10,
        w: 20, h: 20,      // Balas un poco más pequeñas que las del jefe
        vx: vx, 
        vy: vy, 
        active: true, 
        isEnemy: true, 
        frame: 0,
        frameTimer: 0,
        spriteType: 'ship3Bullet' // Reutilizamos el sprite de bala roja
    });
    
    // Sonido diferente (opcional) o el mismo shoot1
    playSound('shoot1'); 
}

init();