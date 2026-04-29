import * as THREE from '../build/three.module.js';
import * as FBXLoader from './jsm/loaders/FBXLoader.js';

import TWEEN from 'https://cdn.jsdelivr.net/npm/@tweenjs/tween.js@18.5.0/dist/tween.esm.js';

import { OrbitControls } from './jsm/controls/OrbitControls.js';
import { PointerLockControls } from './jsm/controls/PointerLockControls.js'
import { LightProbeGenerator } from './jsm/lights/LightProbeGenerator.js';

let mesh, renderer, scene, camera;
let lightProbe;
let spotLight, directionalLightBack, ambientLight, spotLightInside;
let rotationFactor = 0.001;
let clock;
let spotLightInsideTarget = new THREE.Points();
console.log(spotLightInsideTarget);
spotLightInsideTarget.position.set(430,130,280);
var rotationGroup = new THREE.Group();
// linear color space
const lightProbeIntensity = 0.16;
const directionalLightIntensityRare = 0.6;
const directionalLightIntensityVertical = 0.4;
const spotLightIntensity = 1;
const envMapIntensity = 1;


//objects
let objectCar;
var objectSphere;
var objectFloor;

//params
const params = {
    shadows: true,
    exposure: 0.68

};

// renderer
renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
//renderer.toneMapping = THREE.ReinhardToneMapping;
//renderer.shadowMapType = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// tone mapping
/*renderer.toneMapping = THREE.NoToneMapping;

renderer.outputEncoding = THREE.sRGBEncoding;*/

// scene
scene = new THREE.Scene();

// camera
camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 1, 1000);
camera.position.set(0, 12, 50);

// controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.addEventListener('change', render);
controls.minDistance = 30;
controls.maxDistance = 75;
controls.enablePan = true;
controls.enableRotate = true;

const PLcontrols = new PointerLockControls(camera, renderer.domElement);

// probe
/*lightProbe = new THREE.LightProbe();
scene.add(lightProbe);*/

// lights
spotLight = new THREE.SpotLight(0xffffff, spotLightIntensity);
spotLight.position.set(-70, 70, -13);
spotLight.castShadow = true;
spotLight.shadowDarkness = 1;
spotLight.shadowCameraVisible = true;
spotLight.shadow.mapSize.width = 1024;
spotLight.shadow.mapSize.height = 1024;
rotationGroup.add(spotLight);
scene.add(spotLight);

directionalLightBack = new THREE.DirectionalLight(0xfffcbd, 1);
directionalLightBack.position.set(0, 3, 3);
directionalLightBack.castShadow = false;
directionalLightBack.shadow.mapSize.width = 1024;
directionalLightBack.shadow.mapSize.height = 1024;
rotationGroup.add(directionalLightBack);
scene.add(directionalLightBack);


ambientLight = new THREE.AmbientLight(0xfffcdb, directionalLightIntensityRare);
ambientLight.position.set(4, 3, -2);
ambientLight.castShadow = false;
scene.add(ambientLight);

spotLightInside = new THREE.SpotLight(0xfffcbd, 0.4);
spotLightInside.position.set(0, 10, -3);
spotLightInside.angle = 1.10901699437;
spotLightInside.castShadow = true;
spotLightInside.shadow.mapSize.width = 1024;
spotLightInside.shadow.mapSize.height = 1024;
rotationGroup.add(spotLightInside);
scene.add(spotLightInside);



// envmap
const geometry = new THREE.SphereGeometry(80, 32, 32);
const texture = new THREE.TextureLoader().load('img/skypanorama.png');
texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
texture.offset.set(0, 0);
texture.repeat.set(1, 2);

const material = new THREE.MeshBasicMaterial({ map: texture });
material.side = THREE.DoubleSide;
const meshSphere = new THREE.Mesh(geometry, material);
meshSphere.name = "sphere";
meshSphere.doubleSided = false;
meshSphere.scale.set(1, 1, 1);
//meshSphere.rotation.z = Math.PI / 2;
objectSphere = meshSphere;
scene.add(objectSphere);

//floor
//const floorTexture = new THREE.TextureLoader().load('img/road.jpg');
//const floorMat = new THREE.MeshBasicMaterial({ map: floorTexture });

var loader = new THREE.TextureLoader();

var floorTexture = loader.load('img/road.jpeg', function(texture) {

    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.offset.set(0, 0);
    floorTexture.repeat.set(5, 5);

});
var floorMat = new THREE.MeshPhongMaterial({
    color: 0xbfb6bd,
    specular: 0,
    shininess: 0,
    emissive: 0x3f3f3f,
    reflectivity: 0,
    map: floorTexture
});

const floorGeometry = new THREE.PlaneBufferGeometry(165, 165);
const floorMesh = new THREE.Mesh(floorGeometry, floorMat);
floorMesh.receiveShadow = true;
floorMesh.name = "floor";
floorMesh.rotation.x = -Math.PI / 2.0;
objectFloor = floorMesh;
rotationGroup.add(objectFloor);
scene.add(objectFloor);


var onProgress = function(xhr) {
    if (xhr.lengthComputable) {
        var percentComplete = xhr.loaded / xhr.total * 100;
        console.log(Math.round(percentComplete, 2) + '% loaded ');
    }
};

var onError = function(xhr) {};

function onTransitionEnd(event) {

    const element = event.target;
    element.remove();

}

const loadingManager = new THREE.LoadingManager(() => {

    const loadingScreen = document.getElementById('loading-screen');
    loadingScreen.classList.add('fade-out');

    // optional: remove loader from DOM via event listener
    loadingScreen.addEventListener('transitionend', onTransitionEnd);

});

//porsche
const proscheLoader = new FBXLoader.FBXLoader(loadingManager);
proscheLoader.load('./objects/Porsche_Taycan_Turbo_S_2020.FBX', function(model) {
    model.scale.set(0.009, 0.009, 0.009);
    model.position.x = 0;
    model.position.y = 0;
    model.position.z = 0;
    model.rotation.x = -Math.PI / 2;
    model.rotation.z = -Math.PI / 5;
    model.castShadow = true;
    model.receiveShadow = true;
    model.name = "car";
    objectCar = model;
    objectCar.traverse(m => {
        if(m.isMesh){
            m.castShadow = true;
            m.receiveShadow = false;
            if(m.material.map) {
                m.material.map.anisotropy = 0;
                m.material.specular = new THREE.Color(0xffffff);
                m.material.shininess = 30;
            }
        }
    });
    rotationGroup.add(objectCar);
    scene.add(objectCar);
}, onProgress, onError);

// listener
window.addEventListener('resize', onWindowResize, false);

function onWindowResize() {

    renderer.setSize(window.innerWidth, window.innerHeight);

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

}

document.getElementById("colorInputCar").addEventListener("change", function() {
    scene.traverse(function(child) {
        if (child.name.slice(0, 4) === "body") {
            child.material.color.setHex("0x" + document.getElementById("colorInputCar").value.slice(1, 8)); //apply same material to all meshes
        }
    });
});

document.getElementById("colorInputWheel").addEventListener("change", function() {
    scene.traverse(function(child) {
        if (child.name.slice(0, 6) === "silver") {
            child.material.color.setHex("0x" + document.getElementById("colorInputWheel").value.slice(1, 8)); //apply same material to all meshes
        }
    });
});

document.getElementById("section").addEventListener("change", function() {
    scene.traverse(function(child) {
        if (child.name.slice(0, 6) === "brakes") {
            child.material.map = THREE.ImageUtils.loadTexture(document.getElementById("section").value);
            child.material.needsUpdate = true;
        }
    });
});

document.getElementsByTagName("canvas")[0].addEventListener("mousedown", function(){
    if(!outside)
        PLcontrols.lock();
});

document.getElementsByTagName("canvas")[0].addEventListener("mouseup", function(){
    if(!outside)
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

document.getElementById("camera").addEventListener("click", function() {
    if (outside) {    
        //camera.position.set(57.539649379588276, 32.573642272054876, 35.39981042895917);
        rotationFactor = 0;
        outside = false;
        view = false;
        view360.src = "img/icons/360Stop.png";
        objectCar.rotation.z = Math.PI / 7;
        objectFloor.rotation.z = Math.PI / 7;
        cameraPosition.set(57.539649379588276, 32.573642272054876, 35.39981042895917);
        cameraNextToCarPosition.set(20.032051726152062, 15.738044277774089, -1.852258287636838);
        cameraEndPosition.set(1.9440364106713846, 10.331985060453741, -4.1694289939765502);
        cameraStartPosition.set(camera.position.x, camera.position.y, camera.position.z);
        orbitTargetStart.set(0,0,0);
        orbitTargetEnd.set(5,3,31);
        let tweenCameraLookAt = new TWEEN.Tween(orbitTargetStart)
                                        .to(orbitTargetEnd, 1000)
                                        .onUpdate(function(){
                                            controls.target.set(orbitTargetStart.x, orbitTargetStart.y, orbitTargetStart.z);
                                        })
                                        .onComplete(function(){
                                            controls.update();
                                            controls.enabled = false;
                                            isUpdating = false;
                                            var dir = new THREE.Vector3();
                                            PLcontrols.getDirection(dir);
                                        })
                                        .onStart(function(){
                                            scene.remove(spotLight);
                                            objectCar.traverse(m => {
                                                if(m.isMesh){
                                                    if(m.material.map) {
                                                        m.material.map.anisotropy = 16;
                                                        m.material.specular = new THREE.Color(0xffffff);
                                                        m.material.shininess = 0;
                                                    }
                                                }
                                            });
                                        });
        let tweenInsideCar = new TWEEN.Tween(cameraPosition)
            .to(cameraEndPosition, 1000)
            .onUpdate(function() {
                camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
            })
            .onComplete(function() {
            });
        let tweenToCar = new TWEEN.Tween(cameraPosition)
            .to(cameraNextToCarPosition, 1000)
            .onUpdate(function() {
                camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
            })
            .onComplete(function() {
                tweenCameraLookAt.start();
                tweenInsideCar.start();
            });
        let initialPositioning = new TWEEN.Tween(cameraStartPosition)
        .to(cameraPosition, 800)
        .onUpdate(function(){
            camera.position.set(cameraStartPosition.x, cameraStartPosition.y, cameraStartPosition.z)
        })
        .onComplete(function(){
            tweenToCar.start();
        })
        .start();
    }else{
        controls.enabled = true;
        controls.target.set(20,3,31);
        controls.update();
        isUpdating = true;
        view360.src = "img/icons/360.png";
        cameraStartPosition.set(1.9440364106713846, 10.331985060453741, -4.1694289939765502);
        cameraNextToCarPosition.set(20.032051726152062, 15.738044277774089, -1.852258287636838);
        cameraEndPosition.set(57.539649379588276, 32.573642272054876, 35.39981042895917);
        scene.add(spotLight);
        objectCar.traverse(m => {
            if(m.isMesh){
                if(m.material.map) {
                    m.material.map.anisotropy = 0;
                    m.material.specular = new THREE.Color(0xffffff);
                    m.material.shininess = 30;
                }
            }
        });
        let tweenToStartPosition = new TWEEN.Tween(cameraStartPosition)
                                            .to(cameraEndPosition)
                                            .onUpdate(function(){
                                                camera.position.set(cameraStartPosition.x, cameraStartPosition.y, cameraStartPosition.z);
                                            })
                                            .onComplete(function(){
                                                outside = true;
                                                view = true;
                                                rotationFactor = 0.001;
                                            });
        orbitTargetEnd.set(0,0,0);
        orbitTargetStart.set(20,3,31);
        let tweenCameraLookAt = new TWEEN.Tween(orbitTargetStart)
                                        .to(orbitTargetEnd, 1000)
                                        .onUpdate(function(){
                                            controls.target.set(orbitTargetStart.x, orbitTargetStart.y, orbitTargetStart.z);
                                        });
        let tweenOutsideTheCar = new TWEEN.Tween(cameraStartPosition)
                                        .to(cameraNextToCarPosition, 1000)
                                        .onStart(function(){
                                            tweenCameraLookAt.start();
                                        })
                                        .onUpdate(function(){
                                            camera.position.set(cameraStartPosition.x, cameraStartPosition.y, cameraStartPosition.z);
                                        })
                                        .onComplete(function(){
                                            tweenToStartPosition.start();
                                        })
                                        .start();
    }
});


let view360 = document.getElementById("view360");
let view = true;
view360.addEventListener("click", function() {
    if (view == true) {
        view360.src = "img/icons/360Stop.png";
        rotationFactor = 0.0;
        view = false;
    } else {
        view360.src = "img/icons/360.png";
        rotationFactor = 0.001;
        view = true;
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
music.addEventListener("click", function() {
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


function render() {

    renderer.render(scene, camera);
}


//objectSphere = scene.getObjectByName = "sphere";
//console.log(objectSphere);


function animate() {
    requestAnimationFrame(animate);
    scene.remove(spotLightInside.target);
    spotLightInside.target = spotLightInsideTarget;
    scene.add(spotLightInside.target);
    TWEEN.update();
    rotationGroup.rotation.z += rotationFactor;
    if(isUpdating){
        controls.update();
    }
    render();

}

animate();