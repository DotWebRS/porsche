import * as THREE from '../build/three.module.js';
import * as FBXLoader from './jsm/loaders/FBXLoader.js';
import {
    GLTFLoader
} from './jsm/loaders/GLTFLoader.js';
import {
    DRACOLoader
} from './jsm/loaders/DRACOLoader.js';
import TWEEN from 'https://cdn.jsdelivr.net/npm/@tweenjs/tween.js@18.5.0/dist/tween.esm.js';

import {
    OrbitControls
} from './jsm/controls/OrbitControls.js';
import {
    PointerLockControls
} from './jsm/controls/PointerLockControls.js';
import {
    EffectComposer
} from './jsm/postprocessing/EffectComposer.js';
import {
    RenderPass
} from './jsm/postprocessing/RenderPass.js';
import {
    GlitchPass
} from './jsm/postprocessing/GlitchPass.js';
import {
    LightProbeGenerator
} from './jsm/lights/LightProbeGenerator.js';
let fullScreenAllowed = true;
if (window.innerWidth < 1024) {
    fullScreenAllowed = false;
    document.getElementById("fullScreen").style.display = "none";
}
let mode = "day";
let mesh, renderer, scene, camera;
let lightProbe;
let spotLight, directionalLightBack, ambientLight, spotLightInside;
let rotationFactor = 0;
let clock;
let spotLightInsideTarget = new THREE.Points();
spotLightInsideTarget.position.set(430, 130, 280);
var rotationGroup = new THREE.Group();
let interiorColor = 0x000000;
let exteriorColorAll;
let exteriorColorTire;
// linear color space
const lightProbeIntensity = 0.16;
const directionalLightIntensityRare = 0.6;
const directionalLightIntensityVertical = 0.4;
const spotLightIntensity = 1;
const envMapIntensity = 1;

//objects
let objectCar;
var objectCube;
var objectFloor;

//params
const params = {
    shadows: true,
    exposure: 0.68

};

// renderer
let canvas = document.getElementById("canvas");
renderer = new THREE.WebGLRenderer({
    antialias: true
});
renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
renderer.shadowMap.enabled = true;
renderer.setPixelRatio(4);
canvas.appendChild(renderer.domElement);
document.getElementById("start").addEventListener("click", () => {
    document.getElementById("start-popup").style.display = "none";
    /*if (fullScreenAllowed) {
        document.body.requestFullscreen({
            navigationUI: "show"
        });
    }*/
})
// tone mapping
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMappingExposure = 0;


// scene
scene = new THREE.Scene();
// camera
camera = new THREE.PerspectiveCamera(40, canvas.offsetWidth / canvas.offsetHeight, 1, 1000);

camera.position.set(0, 18.01089179212249, 38.66801006025303);
scene.add(camera);
let texture = new THREE.TextureLoader().load("./img/canary_wharf.jpg");
scene.envMap = texture;
// controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.addEventListener('change', render);
controls.minDistance = 30;
controls.maxDistance = 42.5;
controls.enablePan = true;
controls.enableRotate = true;
controls.maxPolarAngle = Math.PI / 2.1;
controls.minPolarAngle = Math.PI / 3.12;
controls.autoRotateSpeed = 0;
if (!fullScreenAllowed) {
    camera.fov = 55;
    controls.maxPolarAngle = Math.PI / 2.7;
    camera.updateProjectionMatrix();
}
const PLcontrols = new PointerLockControls(camera, renderer.domElement);

// probe


const groupLights = new THREE.Group();

// lights
const spotLightInterior = new THREE.HemisphereLight( 0xffffbb, 0x080820, 0.5);
const spotLightInterior2 = new THREE.HemisphereLight( 0xffffbb, 0x080820, 0.5);
const helperInteriorLight = new THREE.HemisphereLightHelper( spotLightInterior, 100 );

//scene.add( spotLightInterior );



spotLight = new THREE.SpotLight(0xffffff, spotLightIntensity);
spotLight.position.set(-70, 70, -13);
spotLight.castShadow = true;
spotLight.shadowDarkness = 1;
spotLight.shadowCameraVisible = true;
spotLight.shadow.mapSize.width = 16384;
spotLight.shadow.mapSize.height = 16384;
spotLight.shadowDarkness = 1.0;
rotationGroup.add(spotLight);
//scene.add(spotLight);

var spotLight2 = new THREE.SpotLight(0xffffff, 1);
spotLight2.position.set(camera.position.x, camera.position.y, camera.position.z); //70,70,-13
spotLight2.castShadow = false;
camera.add(spotLight2);

directionalLightBack = new THREE.HemisphereLight(0xffffbb, 0x080820, 1);
directionalLightBack.position.set(0, 10, 0);

ambientLight = new THREE.AmbientLight(0xffffff, 1); //fffcdb
ambientLight.position.set(4, 3, -2);
ambientLight.castShadow = false;
ambientLight.shadowDarkness = 1.0;
scene.add(ambientLight);

spotLightInside = new THREE.SpotLight(0xffffff, 1);
spotLightInside.position.set(0, 50, -30);
spotLightInside.angle = 0 //1.10901699437;
spotLightInside.castShadow = true;
spotLightInside.shadow.mapSize.width = 2048;
spotLightInside.shadow.mapSize.height = 2048;
// envmap cone
let objectSphere;
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./libs/draco/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
gltfLoader.load('./objects/dayDoom.glb', (gltfModel) => {
    objectSphere = gltfModel.scene;
    gltfModel.scene.traverse(n => {
        if (n.isMesh) {
            let prev = n.material;
            n.material = new THREE.MeshBasicMaterial();
            Object.create( THREE.MeshBasicMaterial.prototype ).copy.call(n.material, prev);
            n.castShadow = false;
            n.receiveShadow = false;
            //n.material.blending = THREE.AditiveBlending;
            if (n.material.map) {
                n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
                n.material.map.minFilter = THREE.LinearFilter;
                n.material.map.encoding = THREE.sRGBEncoding;
            }
        }
    });
    objectSphere.scale.set(0.5, 0.5, 0.5);
    objectSphere.position.y = 0;
    scene.add(objectSphere);
})

var onProgress = function (xhr) {
    if (xhr.lengthComputable) {
        var percentComplete = xhr.loaded / xhr.total * 100;
        console.log(Math.round(percentComplete, 2) + '% loaded ');
    }
};

var onError = function (xhr) {};

function onTransitionEnd(event) {

    const element = event.target;
    element.remove();

}

const loadingManager = new THREE.LoadingManager(() => {
});

//porsche
const proscheLoader = new FBXLoader.FBXLoader(loadingManager);
proscheLoader.load('./objects/Porsche_Taycan_Turbo_S_2020.FBX', function (model) {
    model.scale.set(0.009, 0.009, 0.009);
    model.position.x = 0;
    model.position.y = 0;
    model.position.z = 0;
    model.rotation.x = -Math.PI / 2;
    //model.rotation.z = -Math.PI / 5;
    model.castShadow = true;
    model.receiveShadow = true;
    model.name = "car";
    objectCar = model;

    var urls = ["./img/cubemapDay/px.png", "./img/cubemapDay/nx.png",
        "./img/cubemapDay/py.png", "./img/cubemapDay/ny.png",
        "./img/cubemapDay/pz.png", "./img/cubemapDay/nz.png"
    ];

    var textureCube = new THREE.CubeTextureLoader().load(urls);
    textureCube.format = THREE.RGBFormat;

    objectCar.traverse(m => {
        if (m.name.slice(0, 4) === "body") {
            //karoserija
            m.material = new THREE.MeshPhongMaterial({
                color: 0x408848,
                envMap: textureCube,
                combine: THREE.MultiplyOperation,
                reflectivity: 0.33,

            });
            m.material.emissiveIntensity = 0;
            m.material.needsUpdate = true;
        }
        if (m.isMesh) {
            m.castShadow = true;
            m.receiveShadow = false;
        }
    });
    //rotationGroup.add(objectCar);
    scene.add(objectCar);
    controls.autoRotate = true

    var textureMap = new THREE.TextureLoader().load('img/map.png');
    var objectMap;

    var geometryMap = new THREE.PlaneGeometry(100, 50);
    var materialMap = new THREE.MeshPhongMaterial({
        map: textureMap,
        color: 0xFFFFFF
    });
    materialMap.transparent = true;
    materialMap.side = THREE.DoubleSide;
    var ldp = new THREE.Mesh(geometryMap, materialMap);
    ldp.name = "mapshadow";
    ldp.rotation.x = -Math.PI / 2;
    //ldp.rotation.z = -Math.PI / 5;
    ldp.position.set(-2.5, 0.2, -5);
    objectMap = ldp;
    scene.add(objectMap);
}, onProgress, onError);
// listener
let composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
let glitchPass = new GlitchPass();
composer.addPass(glitchPass);
window.addEventListener('resize', onWindowResize, false);

function onWindowResize() {
    composer.setSize(window.innerWidth, window.innerHeight);
    if (window.innerWidth > 1024) {
        fullScreenAllowed = true;
        document.getElementById("fullScreen").style.display = "";
        controls.maxPolarAngle = Math.PI / 2.1;
        camera.fov = 40;
    } else {
        camera.fov = 55;
        controls.maxPolarAngle = Math.PI / 2.7;
        //objectSphere.scale.y += 
        document.getElementById("fullScreen").style.display = "none";
        fullScreenAllowed = false;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

}

let Icon1 = document.getElementById("Icon1");
let Icon2 = document.getElementById("Icon2");
let Icon3 = document.getElementById("Icon3");
let Icon4 = document.getElementById("Icon4");
let Icon5 = document.getElementById("Icon5");
let Icon6 = document.getElementById("Icon6");
let Icon7 = document.getElementById("Icon7");
let Icon8 = document.getElementById("Icon8");
let Icon9 = document.getElementById("Icon9");
let Icon10 = document.getElementById("Icon10");


Icon1.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x000000;
    else
        exteriorColorTire = 0x000000;
});
Icon2.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0xefefef;
    else
        exteriorColorTire = 0xefefef;
});
Icon3.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x021648;
    else
        exteriorColorTire = 0x021648;
});
Icon4.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x9edef7;
    else
        exteriorColorTire = 0x9edef7;
});
Icon5.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x408848;
    else
        exteriorColorTire = 0x408848;
});
Icon6.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x5f131d;
    else
        exteriorColorTire = 0x5f131d;
});
Icon7.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x345e88;
    else
        exteriorColorTire = 0x345e88;
});
Icon8.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0x990134;
    else
        exteriorColorTire = 0x990134;
});
Icon9.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0xc7c6c1;
    else
        exteriorColorTire = 0xc7c6c1;
});
Icon10.addEventListener("click", function () {
    if (extextSelected == true)
        exteriorColorAll = 0xdfe2e9;
    else
        exteriorColorTire = 0xdfe2e9;
});


//kola
document.getElementById("excolor").addEventListener("click", function () {
    scene.traverse(function (child) {
        if (child.name.slice(0, 4) === "body") {
            child.material.color.setHex(exteriorColorAll);
        }
    });
});

//felne
document.getElementById("excolor").addEventListener("click", function () {
    scene.traverse(function (child) {
        if (child.name.slice(0, 6) === "silver") {
            child.material.color.setHex(exteriorColorTire); //apply same material to all meshes
        }
    });
});

document.getElementsByTagName("canvas")[0].addEventListener("mousedown", function () {
    if (!outside)
        PLcontrols.lock();
});

document.getElementsByTagName("canvas")[0].addEventListener("mouseup", function () {
    if (!outside)
        PLcontrols.unlock();
});

let isUpdating = true;
let outside = true;
let cameraStartPosition = new THREE.Vector3();
let cameraPosition = new THREE.Vector3();
let cameraNextToCarPosition = new THREE.Vector3();
let cameraEndPosition = new THREE.Vector3();
let orbitTargetStart = new THREE.Vector3();
let orbitTargetEnd = new THREE.Vector3();


let Interior_Icon1 = document.getElementById("Interior_Icon1");
let Interior_Icon2 = document.getElementById("Interior_Icon2");
let Interior_Icon3 = document.getElementById("Interior_Icon3");

function interiorColorChange(color) {
    objectCar.traverse(function (child) {
        if (child.name.slice(0, 8) === "interior" && child.name.slice(0, 15) !== "interior_decals") {
            child.material.color.setHex(color);
        }
    });
}

Interior_Icon1.addEventListener("click", function () {
    interiorColor = 0x000000;
    interiorColorChange(interiorColor);
});

Interior_Icon2.addEventListener("click", function () {
    interiorColor = 0x495257;
    interiorColorChange(interiorColor);
});

Interior_Icon3.addEventListener("click", function () {
    interiorColor = 0x544b50;
    interiorColorChange(interiorColor);
});


let interior = document.getElementById("interior");
let exterior = document.getElementById("exterior");

document.getElementById("interior").addEventListener("click", function () {
    glitchPass.goWild = true;
    exterior.classList.remove("silver");
    interior.classList.add("silver");

    excolor.style.display = "none";
    wecolor.style.display = "block";


    if (outside) {
        //camera.position.set(57.539649379588276, 32.573642272054876, 35.39981042895917);
        spotLightInterior.position.set(0.9440364106713846, 10.331985060453741, -3.1694289939765502);
        spotLightInterior2.position.set(0.9440364106713846, 10.331985060453741, 3.1694289939765502);
        scene.add(spotLightInterior);
        scene.add(spotLightInterior2);
        scene.add(helperInteriorLight)
        rotationFactor = 0;
        outside = false;
        view = false;
        view360.src = "img/icons/360Stop.png";
        /********************************************************SENKA POPRAVKA *******************************/
        cameraPosition.set(32.72855787666491, 18.52789073012518, 20.135415438561132);
        cameraNextToCarPosition.set(20.032051726152062, 15.738044277774089, -1.852258287636838);
        cameraEndPosition.set(3.9440364106713846, 10.331985060453741, -3.1694289939765502);
        cameraStartPosition.set(camera.position.x, camera.position.y, camera.position.z);
        orbitTargetStart.set(0, 0, 0);
        orbitTargetEnd.set(5, 3, 31);
        let tweenCameraLookAt = new TWEEN.Tween(orbitTargetStart)
            .to(orbitTargetEnd, 100)
            .onUpdate(function () {
                controls.target.set(orbitTargetStart.x, orbitTargetStart.y, orbitTargetStart.z);
            })
            .onComplete(function () {
                controls.update();
                controls.enabled = false;
                isUpdating = false;
                var dir = new THREE.Vector3();
                PLcontrols.getDirection(dir);
            })
            .onStart(function () {
                //scene.remove(camera.remove(spotLight2));
                spotLight2.intensity = 0.8;
                objectCar.traverse(m => {
                    if (m.isMesh) {
                        if (m.material.map) {
                            m.material.map.anisotropy = 16;
                            m.material.specular = new THREE.Color(0xffffff);
                            m.material.shininess = 0;
                        }
                    }
                });
            });
        let tweenInsideCar = new TWEEN.Tween(cameraPosition)
            .to(cameraEndPosition, 100)
            .onUpdate(function () {
                camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
            })
            .onComplete(function () {});
        let tweenToCar = new TWEEN.Tween(cameraPosition)
            .to(cameraNextToCarPosition, 100)
            .onUpdate(function () {
                camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
            })
            .onComplete(function () {
                tweenCameraLookAt.start();
                tweenInsideCar.start();
            });
        let initialPositioning = new TWEEN.Tween(cameraStartPosition)
            .to(cameraPosition, 500)
            .onUpdate(function () {
                camera.position.set(cameraStartPosition.x, cameraStartPosition.y, cameraStartPosition.z);
            })
            .onComplete(function () {
                tweenToCar.start();
                glitchPass.goWild = false;
            })
            .start();
    }
});

document.getElementById("exterior").addEventListener("click", function () {
    glitchPass.goWild = true;
    interior.classList.remove("silver");
    exterior.classList.add("silver");

    excolor.style.display = "block";
    wecolor.style.display = "none";

    if (!outside) {
        scene.remove(spotLightInterior);
        scene.remove(spotLightInterior2);
        scene.remove(helperInteriorLight)
        controls.enabled = true;
        controls.target.set(20, 3, 31);
        controls.update();
        isUpdating = true;
        view360.src = "img/icons/360.png";
        cameraStartPosition.set(1.9440364106713846, 10.331985060453741, -4.1694289939765502);
        cameraNextToCarPosition.set(20.032051726152062, 15.738044277774089, -1.852258287636838);
        cameraEndPosition.set(32.72855787666491, 18.52789073012518, 20.135415438561132);
        objectCar.traverse(m => {
            if (m.isMesh) {
                if (m.material.map) {
                    m.material.map.anisotropy = 0;
                    m.material.specular = new THREE.Color(0xffffff);
                    m.material.shininess = 30;
                }
            }
        });
        let tweenToStartPosition = new TWEEN.Tween(cameraStartPosition)
            .to(cameraEndPosition, 100)
            .onUpdate(function () {
                camera.position.set(cameraStartPosition.x, cameraStartPosition.y, cameraStartPosition.z);
            })
            .onComplete(function () {
                outside = true;
                view = true;
                //camera.add(spotLight2);
                spotLight2.intensity = 1;
                rotationFactor = 0;
            });
        orbitTargetEnd.set(0, 0, 0);
        orbitTargetStart.set(20, 3, 31);
        let tweenCameraLookAt = new TWEEN.Tween(orbitTargetStart)
            .to(orbitTargetEnd, 100)
            .onUpdate(function () {
                controls.target.set(orbitTargetStart.x, orbitTargetStart.y, orbitTargetStart.z);
            });
        let tweenOutsideTheCar = new TWEEN.Tween(cameraStartPosition)
            .to(cameraNextToCarPosition, 400)
            .onStart(function () {
                tweenCameraLookAt.start();
            })
            .onUpdate(function () {
                camera.position.set(cameraStartPosition.x, cameraStartPosition.y, cameraStartPosition.z);
            })
            .onComplete(function () {
                tweenToStartPosition.start();
                glitchPass.goWild = false;
            })
            .start();
    }
});


let view360 = document.getElementById("view360");
let view = true;
view360.addEventListener("click", function () {
    if (view == true) {
        view360.src = "img/icons/360Stop.png";
        rotationFactor = 0.0;
        view = false;
        controls.autoRotate = false;
    } else {
        view360.src = "img/icons/360.png";
        rotationFactor = 0;
        view = true;
        controls.autoRotate = true;
    }
});

var x = document.getElementById("myAudio");

function playAudio() {
    x.play();
}

function pauseAudio() {
    x.pause();
}

let music = document.getElementById("music");
let musicStop = true;
music.addEventListener("click", function () {
    if (musicStop == true) {
        music.src = "img/icons/volume.png";
        playAudio();
        musicStop = false;
    } else {
        music.src = "img/icons/volumeStop.png";
        pauseAudio();
        musicStop = true;
    }
});
let extextSelected = true;

let wecolor = document.getElementById("wecolor");
let excolor = document.getElementById("excolor");

let wetext = document.getElementById("wetext");
let extext = document.getElementById("extext");

wetext.addEventListener("click", function () {
    extext.classList.remove("silver");
    wetext.classList.add("silver");
    extextSelected = false;
});

extext.addEventListener("click", function () {
    wetext.classList.remove("silver");
    extext.classList.add("silver");
    extextSelected = true;
});

document.getElementById("mode").addEventListener("click", function () {
    glitchPass.goWild = true;
    if (mode == "day") {
        scene.remove(objectSphere);
        mode = "night";
        var urls1 = ["./img/cubemapNight/px.png", "./img/cubemapNight/nx.png",
            "./img/cubemapNight/py.png", "./img/cubemapNight/ny.png",
            "./img/cubemapNight/pz.png", "./img/cubemapNight/nz.png"
        ];

        var textureCube1 = new THREE.CubeTextureLoader().load(urls1);
        textureCube1.format = THREE.RGBFormat;
        objectCar.traverse(child => {
            if (child.isMesh) {
                if (child.material.envMap) {
                    child.material.envMap = textureCube1;
                }
            }

        });

        gltfLoader.load('./objects/nightDoom.glb', (gltfModel) => {
            objectSphere = gltfModel.scene;
            objectSphere.scale.set(0.5, 0.5, 0.5);
            objectSphere.position.y = 0;
            objectSphere.traverse((n)=>{
                if(n.isMesh){
                    
                    let prev = n.material;
                    n.material = new THREE.MeshBasicMaterial();
                    Object.create( THREE.MeshBasicMaterial.prototype ).copy.call(n.material, prev);
                    if (n.material.map) {
                        n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
                        n.material.map.minFilter = THREE.LinearFilter;
                        n.material.map.encoding = THREE.sRGBEncoding;
                    }
                }
            })
            scene.add(objectSphere);
            glitchPass.goWild = false;
        });
        this.innerHTML = "Change to day view";
        this.className = "silver";
    } else {
        scene.remove(objectSphere);
        mode = "day";
        var urls = ["./img/cubemapDay/px.png", "./img/cubemapDay/nx.png",
            "./img/cubemapDay/py.png", "./img/cubemapDay/ny.png",
            "./img/cubemapDay/pz.png", "./img/cubemapDay/nz.png"
        ];

        var textureCube = new THREE.CubeTextureLoader().load(urls);
        textureCube.format = THREE.RGBFormat;
        objectCar.traverse(child => {
            if (child.isMesh) {
                if (child.material.envMap) {
                    child.material.envMap = textureCube;
                }
            }

        });
        gltfLoader.load('./objects/dayDoom.glb', (gltfModel) => {
            objectSphere = gltfModel.scene;
            objectSphere.scale.set(0.5, 0.5, 0.5);
            objectSphere.traverse((n)=>{
                if(n.isMesh){
                    
                    let prev = n.material;
                    n.material = new THREE.MeshBasicMaterial();
                    Object.create( THREE.MeshBasicMaterial.prototype ).copy.call(n.material, prev);
                    if (n.material.map) {
                        n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
                        n.material.map.minFilter = THREE.LinearFilter;
                        n.material.map.encoding = THREE.sRGBEncoding;
                    }
                }
            })
            objectSphere.position.y = 0;
            scene.add(objectSphere);
            glitchPass.goWild = false;
        })
        this.innerHTML = "Change to night view";
        this.className = "";
    }
})

/*document.addEventListener('dblclick', () => {
    if (!document.fullscreenElement) {
        document.getElementById("fullScreen").src = "img/icons/Exitfullscreen.png"
        if (fullScreenAllowed) {
            document.body.requestFullscreen({
                navigationUI: "show"
            });
        }
    } else {
        document.getElementById("fullScreen").src = "img/icons/fullscreen.png"
        document.exitFullscreen();
    }
});*/

/*document.getElementById("fullScreen").addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.getElementById("fullScreen").src = "img/icons/Exitfullscreen.png"
        if (fullScreenAllowed) {
            document.body.requestFullscreen({
                navigationUI: "show"
            });
        }
    } else {
        document.getElementById("fullScreen").src = "img/icons/fullscreen.png"
        document.exitFullscreen();
    }
});*/

function render() {
    if (glitchPass.goWild) {
        composer.render();
    } else {
        renderer.render(scene, camera);
    }
}


//objectSphere = scene.getObjectByName = "sphere";
//console.log(objectSphere);


function animate() {
    requestAnimationFrame(animate);

    scene.remove(spotLightInside.target);
    spotLightInside.target = spotLightInsideTarget;
    scene.add(spotLightInside.target);
    TWEEN.update();
    //rotationGroup.rotation.z += rotationFactor;
    if (isUpdating) {
        controls.update();
    }
    render();

}

animate();