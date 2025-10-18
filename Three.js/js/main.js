const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

let textMesh;
let stars, starGeo, starMaterial;
let colorChangeTimer = 0;
const clock = new THREE.Clock();

lighting();
createText();
particles();
animate();

function particles() {
    const positions = [];
    for (let i = 0; i < 6000; i++) {
        positions.push(
            Math.random() * 600 - 300,
            Math.random() * 600 - 300,
            Math.random() * 600 - 300
        );
    }

    starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

    const sprite = new THREE.TextureLoader().load("assets/images/star.png");
    starMaterial = new THREE.PointsMaterial({
        color: 0xffb6c1,
        size: 0.7,
        map: sprite,
        transparent: true
    });

    stars = new THREE.Points(starGeo, starMaterial);
    scene.add(stars);
}

function animateParticles() {
    if (!starGeo) return;
    const positions = starGeo.attributes.position.array;

    for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= 0.9;
        if (positions[i] < -300) positions[i] = 300;
    }

    starGeo.attributes.position.needsUpdate = true;

    // Change color every 3 seconds
    colorChangeTimer += clock.getDelta();
    if (colorChangeTimer >= 3) {
        const newColor = new THREE.Color(Math.random(), Math.random(), Math.random());
        starMaterial.color = newColor;
        colorChangeTimer = 0;
    }
}

function createText() {
    const loader = new THREE.FontLoader();
    loader.load('assets/fonts/helvetiker_regular.typeface.json', function (font) {
        const textGeometry = new THREE.TextGeometry('Sofia Margaret', {
            font: font,
            size: 3,
            height: 1,
            bevelEnabled: true,
            bevelThickness: 0.1,
            bevelSize: 0.1,
            bevelSegments: 3
        });
        textGeometry.computeBoundingBox();
        const centerOffset = -0.5 * (textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x);

        const textMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            specular: 0x555555,
            shininess: 100
        });

        textMesh = new THREE.Mesh(textGeometry, textMaterial);
        textMesh.position.set(centerOffset, 0, 0);
        textMesh.castShadow = true;
        scene.add(textMesh);

        camera.position.set(0, 0, 20);
    });
}
function lighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 20);
    scene.add(directionalLight);
}

function animate() {
    requestAnimationFrame(animate);
    animateParticles();

    if (textMesh) {
        textMesh.rotation.x += 0.01;
    }
    renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});