import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FiRotateCcw, FiMove } from 'react-icons/fi'
import styles from './VaultCore3D.module.css'

const CHANNELS = ['CASH_OUT', 'TRANSFER', 'PAYMENT', 'DEBIT']

const THEME_PALETTES = {
    paper: {
        metalDark: 0x2a2723,
        metalMid: 0x6f685c,
        copper: 0xb84a1e,
        prussian: 0x1d3e6e,
        safe: 0x0d7a56,
        fraud: 0xc81e1e,
        wire: 0x4b463e,
        fog: 0xe5dec9,
    },
    obsidian: {
        metalDark: 0x2f2b24,
        metalMid: 0x9b9282,
        copper: 0xd98245,
        prussian: 0xd4a853,
        safe: 0x22b57d,
        fraud: 0xeb4d3d,
        wire: 0xa89f91,
        fog: 0x161411,
    },
}

export default function VaultCore3D({
    theme = 'paper',
    loading = false,
    result = null,
    txType = 'CASH_OUT',
    amount = 0,
    balanceError = 0,
}) {
    const mountRef = useRef(null)
    const stateRef = useRef({ theme, loading, result, txType, amount, balanceError })
    const orbitRef = useRef({
        isDragging: false,
        lastX: 0,
        lastY: 0,
        rotX: 0.25,
        rotY: 0.45,
        velX: 0,
        velY: 0.004,
        hoverX: 0,
        hoverY: 0,
    })
    const [hudAngle, setHudAngle] = useState({ x: 14, y: 26 })

    useEffect(() => {
        stateRef.current = { theme, loading, result, txType, amount, balanceError }
    }, [theme, loading, result, txType, amount, balanceError])

    const handleResetView = () => {
        orbitRef.current.rotX = 0.25
        orbitRef.current.rotY = 0.45
        orbitRef.current.velX = 0
        orbitRef.current.velY = 0.004
    }

    useEffect(() => {
        const container = mountRef.current
        if (!container) return

        const width = container.clientWidth || 420
        const height = container.clientHeight || 340

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
        camera.position.set(0, 0.2, 7.2)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(width, height)
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.15
        container.innerHTML = ''
        container.appendChild(renderer.domElement)

        // Lighting rig
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.75)
        scene.add(ambientLight)

        const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2)
        keyLight.position.set(5, 6, 6)
        scene.add(keyLight)

        const rimLight = new THREE.DirectionalLight(0xcbd5e1, 1.4)
        rimLight.position.set(-6, -3, -4)
        scene.add(rimLight)

        const corePointLight = new THREE.PointLight(0xb84a1e, 2.0, 12)
        corePointLight.position.set(0, 0, 0)
        scene.add(corePointLight)

        // Master assembly that user orbits
        const assembly = new THREE.Group()
        scene.add(assembly)

        // 1. Inner Core Crystal (Icosahedron)
        const coreGeo = new THREE.IcosahedronGeometry(0.92, 0)
        const coreMat = new THREE.MeshStandardMaterial({
            color: 0xb84a1e,
            metalness: 0.65,
            roughness: 0.22,
            flatShading: true,
            emissive: 0x000000,
            emissiveIntensity: 0.4,
        })
        const coreMesh = new THREE.Mesh(coreGeo, coreMat)
        assembly.add(coreMesh)

        // 2. Outer Geodesic Wire Cage
        const cageGeo = new THREE.IcosahedronGeometry(1.32, 1)
        const cageWireMat = new THREE.MeshBasicMaterial({
            color: 0x4b463e,
            wireframe: true,
            transparent: true,
            opacity: 0.36,
        })
        const cageMesh = new THREE.Mesh(cageGeo, cageWireMat)
        assembly.add(cageMesh)

        // 3. Three Concentric Machined Gimbal Rings
        const ring1Group = new THREE.Group()
        const ring1Mat = new THREE.MeshStandardMaterial({
            color: 0x2a2723,
            metalness: 0.85,
            roughness: 0.25,
        })
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.045, 16, 72), ring1Mat)
        ring1Group.add(ring1)

        // Radial precision notches on Ring 1
        const notchGeo = new THREE.BoxGeometry(0.05, 0.16, 0.08)
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2
            const notch = new THREE.Mesh(notchGeo, ring1Mat)
            notch.position.set(Math.cos(angle) * 1.75, Math.sin(angle) * 1.75, 0)
            notch.rotation.z = angle + Math.PI / 2
            ring1Group.add(notch)
        }
        assembly.add(ring1Group)

        const ring2Mat = new THREE.MeshStandardMaterial({
            color: 0xb84a1e,
            metalness: 0.78,
            roughness: 0.28,
        })
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.032, 14, 80), ring2Mat)
        ring2.rotation.x = Math.PI / 3
        assembly.add(ring2)

        const ring3Mat = new THREE.MeshStandardMaterial({
            color: 0x6f685c,
            metalness: 0.75,
            roughness: 0.32,
        })
        const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.024, 12, 96), ring3Mat)
        ring3.rotation.y = Math.PI / 4
        assembly.add(ring3)

        // 4. Four Orbiting Channel Nodes (CASH_OUT, TRANSFER, PAYMENT, DEBIT)
        const orbitNodesGroup = new THREE.Group()
        const nodeMeshes = []
        const nodeMaterials = []
        const nodeShapes = [
            new THREE.OctahedronGeometry(0.18, 0),
            new THREE.TorusGeometry(0.15, 0.05, 10, 24),
            new THREE.BoxGeometry(0.24, 0.16, 0.06),
            new THREE.CylinderGeometry(0.16, 0.16, 0.07, 16),
        ]

        CHANNELS.forEach((ch, idx) => {
            const mat = new THREE.MeshStandardMaterial({
                color: 0x6f685c,
                metalness: 0.7,
                roughness: 0.25,
                emissive: 0x000000,
                emissiveIntensity: 0.5,
            })
            const mesh = new THREE.Mesh(nodeShapes[idx], mat)
            const angle = (idx / 4) * Math.PI * 2
            mesh.position.set(Math.cos(angle) * 2.5, 0, Math.sin(angle) * 2.5)
            orbitNodesGroup.add(mesh)
            nodeMeshes.push(mesh)
            nodeMaterials.push(mat)
        })
        assembly.add(orbitNodesGroup)

        // 5. Flanking 3D Balance Integrity Columns (left/right vertical telemetry bars)
        const pillarGroup = new THREE.Group()
        const basePillarMat = new THREE.MeshStandardMaterial({
            color: 0x1d3e6e,
            metalness: 0.55,
            roughness: 0.35,
        })
        const errPillarMat = new THREE.MeshStandardMaterial({
            color: 0xc81e1e,
            metalness: 0.5,
            roughness: 0.3,
        })

        const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), basePillarMat)
        leftPillar.position.set(-3.1, -0.2, 0)
        pillarGroup.add(leftPillar)

        const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), errPillarMat)
        rightPillar.position.set(3.1, -0.2, 0)
        pillarGroup.add(rightPillar)

        // Subtle base datum bar
        const datumBar = new THREE.Mesh(
            new THREE.BoxGeometry(6.6, 0.025, 0.06),
            new THREE.MeshStandardMaterial({ color: 0x6f685c, metalness: 0.7, roughness: 0.4 })
        )
        datumBar.position.set(0, -1.95, 0)
        pillarGroup.add(datumBar)
        scene.add(pillarGroup)

        // 6. Scanning Laser Ring (active when loading)
        const scanRingMat = new THREE.MeshBasicMaterial({
            color: 0xb84a1e,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
        })
        const scanRing = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.66, 64), scanRingMat)
        scanRing.rotation.x = Math.PI / 2
        assembly.add(scanRing)

        // Pointer interaction handlers
        const dom = renderer.domElement
        const onPointerDown = (e) => {
            orbitRef.current.isDragging = true
            orbitRef.current.lastX = e.clientX
            orbitRef.current.lastY = e.clientY
            dom.style.cursor = 'grabbing'
        }
        const onPointerMove = (e) => {
            const rect = dom.getBoundingClientRect()
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
            orbitRef.current.hoverX = ny * 0.18
            orbitRef.current.hoverY = nx * 0.22

            if (orbitRef.current.isDragging) {
                const dx = e.clientX - orbitRef.current.lastX
                const dy = e.clientY - orbitRef.current.lastY
                orbitRef.current.lastX = e.clientX
                orbitRef.current.lastY = e.clientY
                orbitRef.current.velY = dx * 0.008
                orbitRef.current.velX = dy * 0.008
                orbitRef.current.rotY += dx * 0.01
                orbitRef.current.rotX += dy * 0.01
            }
        }
        const onPointerUp = () => {
            orbitRef.current.isDragging = false
            dom.style.cursor = 'grab'
        }

        dom.style.cursor = 'grab'
        dom.addEventListener('pointerdown', onPointerDown)
        window.addEventListener('pointermove', onPointerMove)
        window.addEventListener('pointerup', onPointerUp)

        // ResizeObserver for crisp responsive canvas
        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const w = entry.contentRect.width
                const h = entry.contentRect.height
                if (w > 0 && h > 0) {
                    camera.aspect = w / h
                    camera.updateProjectionMatrix()
                    renderer.setSize(w, h)
                }
            }
        })
        resizeObserver.observe(container)

        let frameId = 0
        let tick = 0
        const clock = new THREE.Clock()

        const animate = () => {
            frameId = requestAnimationFrame(animate)
            const dt = Math.min(clock.getDelta(), 0.05)
            const elapsed = clock.elapsedTime
            tick++

            const st = stateRef.current
            const pal = THEME_PALETTES[st.theme] || THEME_PALETTES.paper
            const isFraud = st.result?.isFraud === 1
            const isSafe = st.result?.isFraud === 0

            // Target core & accent colors by verdict
            let targetCoreHex = pal.copper
            let targetEmissiveHex = 0x000000
            let targetEmissiveInt = 0.25

            if (st.loading) {
                targetCoreHex = pal.prussian
                targetEmissiveHex = pal.copper
                targetEmissiveInt = 0.75
            } else if (isFraud) {
                targetCoreHex = pal.fraud
                targetEmissiveHex = pal.fraud
                targetEmissiveInt = 0.7 + Math.sin(elapsed * 7) * 0.3
            } else if (isSafe) {
                targetCoreHex = pal.safe
                targetEmissiveHex = pal.safe
                targetEmissiveInt = 0.45
            }

            coreMat.color.lerp(new THREE.Color(targetCoreHex), 0.08)
            coreMat.emissive.lerp(new THREE.Color(targetEmissiveHex), 0.08)
            coreMat.emissiveIntensity = THREE.MathUtils.lerp(coreMat.emissiveIntensity, targetEmissiveInt, 0.1)

            ring1Mat.color.lerp(new THREE.Color(pal.metalDark), 0.08)
            ring2Mat.color.lerp(new THREE.Color(isFraud ? pal.fraud : isSafe ? pal.safe : pal.copper), 0.08)
            ring3Mat.color.lerp(new THREE.Color(pal.metalMid), 0.08)
            cageWireMat.color.lerp(new THREE.Color(isFraud ? pal.fraud : pal.wire), 0.08)
            corePointLight.color.lerp(new THREE.Color(targetCoreHex), 0.1)

            // Orbit momentum + subtle auto spin
            const orb = orbitRef.current
            if (!orb.isDragging) {
                orb.rotY += orb.velY + dt * (st.loading ? 1.15 : 0.16)
                orb.rotX += orb.velX
                orb.velX *= 0.92
                orb.velY *= 0.92
            }
            orb.rotX = THREE.MathUtils.clamp(orb.rotX, -1.2, 1.2)

            assembly.rotation.x = THREE.MathUtils.lerp(assembly.rotation.x, orb.rotX + orb.hoverX, 0.12)
            assembly.rotation.y = THREE.MathUtils.lerp(assembly.rotation.y, orb.rotY + orb.hoverY, 0.12)

            // Core & ring kinematics
            const spinMult = st.loading ? 3.2 : isFraud ? 1.9 : 1.0
            coreMesh.rotation.y += dt * 0.45 * spinMult
            coreMesh.rotation.x = Math.sin(elapsed * 0.8) * 0.25

            const targetCageScale = isFraud ? 1.15 + Math.sin(elapsed * 6) * 0.04 : st.loading ? 1.08 : 1.0
            cageMesh.scale.setScalar(THREE.MathUtils.lerp(cageMesh.scale.x, targetCageScale, 0.1))
            cageMesh.rotation.y -= dt * 0.3 * spinMult
            cageMesh.rotation.z += dt * 0.18

            if (isFraud) {
                // Micro-tremor alert on inner core
                coreMesh.position.x = Math.sin(elapsed * 32) * 0.025
                coreMesh.position.y = Math.cos(elapsed * 27) * 0.025
            } else {
                coreMesh.position.set(0, Math.sin(elapsed * 1.4) * 0.04, 0)
            }

            // Gimbal rings
            if (st.loading) {
                ring1Group.rotation.x = THREE.MathUtils.lerp(ring1Group.rotation.x, 0, 0.08)
                ring1Group.rotation.z += dt * 1.8
                ring2.rotation.x = THREE.MathUtils.lerp(ring2.rotation.x, Math.PI / 2, 0.08)
                ring2.rotation.y += dt * 2.2
            } else {
                ring1Group.rotation.x = Math.sin(elapsed * 0.5) * 0.45
                ring1Group.rotation.y += dt * 0.22 * spinMult
                ring2.rotation.x = Math.PI / 3 + Math.cos(elapsed * 0.4) * 0.2
                ring2.rotation.z -= dt * 0.32 * spinMult
                ring3.rotation.y += dt * 0.15 * spinMult
            }

            // Orbiting channel satellites
            orbitNodesGroup.rotation.y += dt * 0.25
            CHANNELS.forEach((ch, idx) => {
                const active = st.txType === ch
                const m = nodeMeshes[idx]
                const mat = nodeMaterials[idx]
                const targetScale = active ? 1.48 : 0.85
                m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, targetScale, 0.12))
                m.rotation.x += dt * (active ? 1.5 : 0.4)
                m.rotation.y += dt * (active ? 1.8 : 0.5)
                mat.color.lerp(new THREE.Color(active ? pal.copper : pal.metalMid), 0.12)
                mat.emissive.lerp(new THREE.Color(active ? pal.copper : 0x000000), 0.12)
            })

            // Balance integrity pillars scale dynamically with amount & balanceError
            const amtNorm = Math.min(Math.log10(Math.max(st.amount || 1, 1)) / 6, 1)
            const errNorm = Math.min(Math.log10(Math.abs(st.balanceError || 0) + 1) / 6, 1)
            const targetLeftH = 0.4 + amtNorm * 1.6
            const targetRightH = 0.35 + errNorm * 1.65
            leftPillar.scale.y = THREE.MathUtils.lerp(leftPillar.scale.y, targetLeftH, 0.1)
            rightPillar.scale.y = THREE.MathUtils.lerp(rightPillar.scale.y, targetRightH, 0.1)
            basePillarMat.color.lerp(new THREE.Color(pal.prussian), 0.1)
            errPillarMat.color.lerp(
                new THREE.Color(Math.abs(st.balanceError) > 0.01 ? pal.fraud : pal.safe),
                0.1
            )

            // Scanning laser ring
            if (st.loading) {
                scanRingMat.opacity = THREE.MathUtils.lerp(scanRingMat.opacity, 0.8, 0.15)
                scanRingMat.color.setHex(pal.copper)
                scanRing.position.y = Math.sin(elapsed * 5) * 1.45
            } else {
                scanRingMat.opacity = THREE.MathUtils.lerp(scanRingMat.opacity, 0, 0.15)
            }

            if (tick % 12 === 0) {
                setHudAngle({
                    x: Math.round((orb.rotX * 180) / Math.PI),
                    y: Math.round((((orb.rotY * 180) / Math.PI) % 360 + 360) % 360),
                })
            }

            renderer.render(scene, camera)
        }

        animate()

        return () => {
            cancelAnimationFrame(frameId)
            resizeObserver.disconnect()
            dom.removeEventListener('pointerdown', onPointerDown)
            window.removeEventListener('pointermove', onPointerMove)
            window.removeEventListener('pointerup', onPointerUp)
            renderer.dispose()
        }
    }, [])

    const stateLabel = loading
        ? 'SCANNING TELEMETRY'
        : result?.isFraud === 1
            ? 'ANOMALY LOCK // FRAUD'
            : result?.isFraud === 0
                ? 'LEDGER VERIFIED // SAFE'
                : 'STANDBY // READY'

    const stateTone = loading
        ? 'scan'
        : result?.isFraud === 1
            ? 'fraud'
            : result?.isFraud === 0
                ? 'safe'
                : 'idle'

    return (
        <div className={styles.stageWrap}>
            <div className={styles.hudTop}>
                <div className={`${styles.stateChip} ${styles[`chip_${stateTone}`]}`}>
                    <span className={styles.chipDot} />
                    <span className="mono-num">{stateLabel}</span>
                </div>
                <button
                    type="button"
                    className={styles.resetBtn}
                    onClick={handleResetView}
                    title="Reset 3D orientation"
                >
                    <FiRotateCcw />
                    <span>Reset Axis</span>
                </button>
            </div>

            <div ref={mountRef} className={styles.canvasMount} />

            <div className={styles.hudBottom}>
                <span className={`${styles.hudMeta} mono-num`}>
                    <FiMove /> DRAG TO ORBIT · AZ {hudAngle.y}° / EL {hudAngle.x}°
                </span>
                <span className={`${styles.hudMeta} mono-num`}>
                    CHANNEL: <strong>{txType}</strong>
                </span>
            </div>
        </div>
    )
}
