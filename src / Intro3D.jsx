import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";

export const Intro3D = ({ onDone }) => {
  const mountRef = useRef(null);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#FFFFFF");

    const width = container.clientWidth;
    const height = container.clientHeight;
    const isMobile = width < 768;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const startZ = isMobile ? 8.4 : 6.2;
    const endZ = isMobile ? 2.4 : 1.75;
    camera.position.set(0, 0.15, startZ);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeef5ff, 0.75);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const createLidTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 2048;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#FBFBFD";
      ctx.fillRect(0, 0, 1024, 2048);

      const grad = ctx.createLinearGradient(160, 220, 860, 1820);
      grad.addColorStop(0, "#E5E5EA");
      grad.addColorStop(0.5, "#F2F2F7");
      grad.addColorStop(1, "#D1D1D6");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(150, 180, 724, 1688, 110);
      ctx.fill();

      const screenGrad = ctx.createLinearGradient(180, 210, 840, 1830);
      screenGrad.addColorStop(0, "#1C1C1E");
      screenGrad.addColorStop(0.45, "#3A3A3C");
      screenGrad.addColorStop(0.7, "#8E8E93");
      screenGrad.addColorStop(1, "#1C1C1E");

      ctx.fillStyle = screenGrad;
      ctx.beginPath();
      ctx.roundRect(174, 204, 676, 1640, 92);
      ctx.fill();

      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.roundRect(412, 245, 200, 52, 26);
      ctx.fill();

      const tex = new THREE.CanvasTexture(canvas);
      tex.anisotropy = 8;
      return tex;
    };

    const createPhoneScreenTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 2048;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 1024, 2048);

      ctx.fillStyle = "#1D1D1F";
      ctx.beginPath();
      ctx.roundRect(392, 55, 240, 62, 31);
      ctx.fill();

      ctx.fillStyle = "#1D1D1F";
      ctx.font = "bold 56px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Apple Suren", 512, 240);

      ctx.fillStyle = "#86868B";
      ctx.font = "34px sans-serif";
      ctx.fillText("Оригинальная техника Apple и Samsung", 512, 305);

      ctx.fillStyle = "#F5F5F7";
      ctx.beginPath();
      ctx.roundRect(80, 390, 864, 720, 64);
      ctx.fill();

      ctx.fillStyle = "#1D1D1F";
      ctx.font = "bold 46px sans-serif";
      ctx.fillText("iPhone 16 Pro Max", 512, 520);

      ctx.fillStyle = "#0071E3";
      ctx.beginPath();
      ctx.roundRect(262, 930, 500, 100, 50);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText("Открыть каталог", 512, 992);

      ctx.fillStyle = "#F5F5F7";
      ctx.beginPath();
      ctx.roundRect(80, 1160, 864, 680, 64);
      ctx.fill();

      ctx.fillStyle = "#1D1D1F";
      ctx.font = "bold 44px sans-serif";
      ctx.fillText("Samsung Galaxy S25 Ultra", 512, 1290);

      const tex = new THREE.CanvasTexture(canvas);
      tex.anisotropy = 8;
      return tex;
    };

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const boxW = 2.0;
    const boxH = 3.8;
    const boxD = 0.55;

    const cardboardMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7f7f9,
      roughness: 0.45,
      metalness: 0.05,
      clearcoat: 0.15,
    });

    const lidTopMat = new THREE.MeshPhysicalMaterial({
      map: createLidTexture(),
      roughness: 0.25,
      metalness: 0.1,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
    });

    const baseMesh = new THREE.Mesh(
      new THREE.BoxGeometry(boxW * 0.96, boxH * 0.96, boxD * 0.7),
      cardboardMat
    );
    baseMesh.position.z = -0.05;
    rootGroup.add(baseMesh);

    const phoneGroup = new THREE.Group();
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xc8c5be,
      metalness: 0.88,
      roughness: 0.22,
    });
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.78, 3.56, 0.18),
      titaniumMat
    );
    phoneGroup.add(phoneBody);

    const screenMat = new THREE.MeshBasicMaterial({
      map: createPhoneScreenTexture(),
    });
    const phoneScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.66, 3.44),
      screenMat
    );
    phoneScreen.position.z = 0.095;
    phoneGroup.add(phoneScreen);
    phoneGroup.position.z = 0.08;
    rootGroup.add(phoneGroup);

    const lidMaterials = [
      cardboardMat,
      cardboardMat,
      cardboardMat,
      cardboardMat,
      lidTopMat,
      cardboardMat,
    ];
    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(boxW, boxH, boxD * 0.55),
      lidMaterials
    );
    lidMesh.position.z = 0.18;
    rootGroup.add(lidMesh);

    rootGroup.rotation.set(0.16, -1.3, -0.2);

    const startTime = performance.now();
    let frameId;
    let finished = false;

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      const floatY = Math.sin(elapsed * 3.2) * 0.12;
      rootGroup.position.y = floatY;

      if (elapsed < 1.35) {
        const t = elapsed / 1.35;
        const ease = 1 - Math.pow(1 - t, 3);
        rootGroup.rotation.y = -1.3 + ease * (Math.PI * 2 + 1.3);
        rootGroup.rotation.x = 0.16 * (1 - ease);
        rootGroup.rotation.z = -0.2 * (1 - ease);
      } else if (elapsed < 2.55) {
        rootGroup.rotation.set(0, 0, 0);
        const t = (elapsed - 1.35) / 1.2;
        const ease = t * t * (3 - 2 * t);
        lidMesh.position.z = 0.18 + ease * 1.4;
        lidMesh.position.y = ease * 3.4;
        lidMesh.rotation.x = -ease * 0.45;
        baseMesh.position.z = -0.05 - ease * 1.5;
        baseMesh.position.y = -ease * 2.6;
      } else if (elapsed < 3.75) {
        lidMesh.visible = false;
        baseMesh.visible = false;
        const t = (elapsed - 2.55) / 1.2;
        const ease = t * t * t;
        phoneGroup.position.z = 0.08 + ease * 1.2;
        camera.position.z = startZ - ease * (startZ - endZ);
        rootGroup.position.y = floatY * (1 - ease);
      } else if (!finished) {
        finished = true;
        setFadingOut(true);
        setTimeout(() => onDone(), 450);
      }

      renderer.render(scene, camera);
      if (!finished) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = prevOverflow;
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-white"
      initial={{ opacity: 1 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <div ref={mountRef} className="h-full w-full" />
      <motion.p
        className="pointer-events-none absolute top-8 text-xs font-semibold uppercase tracking-[0.3em] text-[#86868B] sm:top-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: fadingOut ? 0 : 1 }}
        transition={{ duration: 0.6 }}
      >
        Apple Suren
      </motion.p>
      <button
        type="button"
        onClick={onDone}
        className="glass absolute bottom-6 right-6 rounded-full px-4 py-2.5 text-xs font-medium text-[#1D1D1F] shadow-sm transition-colors duration-200 hover:bg-white"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        Пропустить интро
      </button>
    </motion.div>
  );
};
