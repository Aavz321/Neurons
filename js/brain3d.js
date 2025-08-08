// Cerebro 3D Interactivo con Three.js
class Brain3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.stats = null;
        
        // Configuración del cerebro
        this.brainRadius = 50;
        this.neuronCount = 100; // Reducido a 100
        this.connectionCount = 1; // Reducido a 1
        this.animationSpeed = 1.0;
        
        // Configuración de conexiones dinámicas
        this.minConnectionDistance = 8; // Distancia mínima para crear conexión
        this.maxConnectionDistance = 25; // Distancia máxima para mantener conexión
        this.connectionUpdateInterval = 30; // Frames entre actualizaciones de conexiones
        this.connectionUpdateCounter = 0;
        
        // Variables para cambios pendientes
        this.pendingNeuronCount = 100;
        this.pendingConnectionCount = 1;
        this.pendingAnimationSpeed = 1.0;
        this.isProcessing = false;
        
        // Variables de color personalizables
        this.neuronColor = 0x81c784; // Color de las neuronas (verde por defecto)
        this.neuronEmissiveColor = 0x2e7d32; // Color emisivo de las neuronas
        this.connectionLineColor = 0x9c27b0; // Color de las líneas de conexión (morado por defecto)
        this.travelingPointColor = 0xffeb3b; // Color de los puntos viajeros (amarillo por defecto)
        this.brainColor = 0x4fc3f7; // Color del cerebro (azul por defecto)
        
        // Arrays para almacenar objetos
        this.neurons = [];
        this.connections = [];
        this.neuronInstances = null;
        this.connectionLines = null;
        this.travelingPoints = []; // Puntos que viajan por las conexiones
        
        // Materiales y geometrías
        this.neuronGeometry = null;
        this.neuronMaterial = null;
        this.connectionMaterial = null;
        
        // Variables de animación
        this.time = 0;
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.hoveredNeuron = null;
        
        // Variables para hover suave
        this.hoverScale = 1.0;
        this.targetHoverScale = 1.0;
        this.hoverLerpFactor = 0.1;
        
        // Variables para conexiones estables
        this.connectionCurves = []; // Almacenar curvas de conexiones
        this.needsConnectionUpdate = false; // Flag para actualizar conexiones
        this.connectionPairs = []; // Almacenar pares de neuronas conectadas
        this.connectionCurvatures = []; // Almacenar curvaturas fijas para cada conexión
        this.connectionGeometry = null; // Geometría de conexiones
        this.connectionPositions = []; // Posiciones de las líneas
        this.connectionColors = []; // Colores de las líneas
        
        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupControls();
        this.setupLights();
        this.setupBrain();
        this.setupNeurons();
        this.setupConnections();
        this.setupTravelingPoints();
        this.setupEventListeners();
        this.setupStats();
        
        // Ocultar loading
        document.getElementById('loading').style.display = 'none';
        
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        
        // Agregar niebla para profundidad
        this.scene.fog = new THREE.Fog(0x0a0a0a, 100, 300);
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        // Posición inicial en el centro del cerebro
        this.camera.position.set(0, 0, 0);
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        
        document.getElementById('container').appendChild(this.renderer.domElement);
    }

    setupControls() {
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 20; // Más cerca del cerebro
        this.controls.maxDistance = 150;
        this.controls.maxPolarAngle = Math.PI;
        
        // Posición inicial centrada en el cerebro
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    setupLights() {
        // Luz ambiental
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);

        // Luz direccional principal
        const directionalLight = new THREE.DirectionalLight(0x4fc3f7, 0.8);
        directionalLight.position.set(50, 50, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Luz puntual para efectos
        const pointLight = new THREE.PointLight(0x81c784, 0.5, 100);
        pointLight.position.set(-30, 30, -30);
        this.scene.add(pointLight);
    }

    setupBrain() {
        // Crear esfera transparente del cerebro - más transparente
        const brainGeometry = new THREE.SphereGeometry(this.brainRadius, 32, 32);
        const brainMaterial = new THREE.MeshPhongMaterial({
            color: this.brainColor,
            transparent: true,
            opacity: 0.05, // Más transparente
            side: THREE.DoubleSide
        });
        
        const brain = new THREE.Mesh(brainGeometry, brainMaterial);
        this.scene.add(brain);

        // Agregar borde al cerebro - más sutil
        const brainWireframe = new THREE.LineSegments(
            new THREE.WireframeGeometry(brainGeometry),
            new THREE.LineBasicMaterial({ 
                color: this.brainColor, 
                transparent: true, 
                opacity: 0.15 // Más sutil
            })
        );
        this.scene.add(brainWireframe);
    }

    setupNeurons() {
        // Crear geometría y material para las neuronas - más pequeñas y suaves
        this.neuronGeometry = new THREE.SphereGeometry(0.6, 12, 12); // Más suave
        this.neuronMaterial = new THREE.MeshPhongMaterial({
            color: this.neuronColor,
            emissive: this.neuronEmissiveColor,
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.9,
            shininess: 100 // Más brillante
        });

        // Crear matriz de instancias para optimización
        this.neuronInstances = new THREE.InstancedMesh(
            this.neuronGeometry,
            this.neuronMaterial,
            this.neuronCount
        );
        this.neuronInstances.castShadow = true;
        this.scene.add(this.neuronInstances);

        // Generar posiciones de neuronas dentro de la esfera
        this.generateNeuronPositions();
    }

    generateNeuronPositions() {
        this.neurons = [];
        const matrix = new THREE.Matrix4();
        
        for (let i = 0; i < this.neuronCount; i++) {
            // Generar posición aleatoria dentro de la esfera
            const phi = Math.acos(2 * Math.random() - 1);
            const theta = 2 * Math.PI * Math.random();
            const r = this.brainRadius * Math.cbrt(Math.random());
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);

            const neuron = {
                id: i,
                position: new THREE.Vector3(x, y, z),
                originalPosition: new THREE.Vector3(x, y, z),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.08, // Movimiento más suave
                    (Math.random() - 0.5) * 0.08,
                    (Math.random() - 0.5) * 0.08
                ),
                scale: 1.0,
                pulsePhase: Math.random() * Math.PI * 2,
                connections: []
            };

            this.neurons.push(neuron);

            // Aplicar matriz de transformación
            matrix.setPosition(neuron.position);
            this.neuronInstances.setMatrixAt(i, matrix);
        }

        this.neuronInstances.instanceMatrix.needsUpdate = true;
    }

    setupConnections() {
        this.createConnections();
    }

    createConnections() {
        // Limpiar conexiones existentes
        if (this.connectionLines) {
            this.scene.remove(this.connectionLines);
        }
        this.connectionCurves = [];
        this.connectionPairs = [];
        this.connectionCurvatures = [];
        this.connectionPositions = [];
        this.connectionColors = [];

        // Limpiar conexiones de todas las neuronas
        for (let i = 0; i < this.neurons.length; i++) {
            this.neurons[i].connections = [];
        }

        // Crear geometría para las conexiones suaves
        this.connectionGeometry = new THREE.BufferGeometry();

        // Crear conexiones dinámicas basadas en distancia
        for (let i = 0; i < this.neurons.length; i++) {
            const neuron = this.neurons[i];
            
            // Encontrar neuronas cercanas
            const nearbyNeurons = [];
            for (let j = 0; j < this.neurons.length; j++) {
                if (i !== j) {
                    const distance = neuron.position.distanceTo(this.neurons[j].position);
                    if (distance <= this.maxConnectionDistance) {
                        nearbyNeurons.push({ 
                            index: j, 
                            distance: distance 
                        });
                    }
                }
            }

            // Ordenar por distancia
            nearbyNeurons.sort((a, b) => a.distance - b.distance);
            
            // Crear conexiones con las más cercanas
            let connectionsMade = 0;
            for (let k = 0; k < nearbyNeurons.length && connectionsMade < this.connectionCount; k++) {
                const targetIndex = nearbyNeurons[k].index;
                const targetNeuron = this.neurons[targetIndex];
                const distance = nearbyNeurons[k].distance;

                // Solo crear conexión si está dentro del rango válido
                if (distance >= this.minConnectionDistance && distance <= this.maxConnectionDistance) {
                    // Evitar conexiones duplicadas
                    if (!neuron.connections.includes(targetIndex) && 
                        !targetNeuron.connections.includes(i)) {
                        
                        neuron.connections.push(targetIndex);

                        // Guardar el par de neuronas conectadas
                        this.connectionPairs.push({
                            startIndex: i,
                            endIndex: targetIndex
                        });

                        // Generar curvatura fija para esta conexión
                        const curvature = {
                            curveAmount: (Math.random() - 0.5) * 0.8,
                            perpendicular: new THREE.Vector3(
                                Math.random() - 0.5,
                                Math.random() - 0.5,
                                Math.random() - 0.5
                            ).normalize()
                        };
                        this.connectionCurvatures.push(curvature);

                        // Crear curva inicial
                        const curve = this.createSmoothConnection(neuron.position, targetNeuron.position, curvature);
                        this.connectionCurves.push(curve);
                        
                        const points = curve.getPoints(30); // Más puntos para mayor suavidad

                        // Agregar puntos de la curva
                        for (let p = 0; p < points.length - 1; p++) {
                            const point1 = points[p];
                            const point2 = points[p + 1];
                            
                            this.connectionPositions.push(
                                point1.x, point1.y, point1.z,
                                point2.x, point2.y, point2.z
                            );

                            // Color degradado de la línea
                            const intensity1 = 1 - (p / points.length);
                            const intensity2 = 1 - ((p + 1) / points.length);
                            
                            this.connectionColors.push(
                                intensity1, intensity1, intensity1,
                                intensity2, intensity2, intensity2
                            );
                        }
                        
                        connectionsMade++;
                    }
                }
            }
        }

        // Crear geometría de líneas
        this.connectionGeometry.setAttribute('position', 
            new THREE.Float32BufferAttribute(this.connectionPositions, 3));
        this.connectionGeometry.setAttribute('color', 
            new THREE.Float32BufferAttribute(this.connectionColors, 3));

        // Material para las líneas - color personalizable
        this.connectionMaterial = new THREE.LineBasicMaterial({
            color: this.connectionLineColor,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            linewidth: 1
        });

        this.connectionLines = new THREE.LineSegments(this.connectionGeometry, this.connectionMaterial);
        this.scene.add(this.connectionLines);
    }

    updateConnections() {
        if (!this.connectionLines || this.connectionPairs.length === 0) return;

        const positions = this.connectionLines.geometry.attributes.position.array;
        const colors = this.connectionLines.geometry.attributes.color.array;
        let positionIndex = 0;
        let colorIndex = 0;

        // Actualizar cada conexión con las posiciones actuales de las neuronas
        for (let i = 0; i < this.connectionPairs.length; i++) {
            const pair = this.connectionPairs[i];
            const startNeuron = this.neurons[pair.startIndex];
            const endNeuron = this.neurons[pair.endIndex];
            const curvature = this.connectionCurvatures[i];

            // Verificar si la conexión sigue siendo válida
            const distance = startNeuron.position.distanceTo(endNeuron.position);
            if (distance < this.minConnectionDistance || distance > this.maxConnectionDistance) {
                // Marcar para actualizar conexiones específicas
                this.updateSpecificConnections();
                return;
            }

            // Recrear curva con posiciones actuales pero curvatura fija
            const curve = this.createSmoothConnection(startNeuron.position, endNeuron.position, curvature);
            this.connectionCurves[i] = curve;
            
            const points = curve.getPoints(30);

            // Actualizar posiciones de las líneas
            for (let p = 0; p < points.length - 1; p++) {
                const point1 = points[p];
                const point2 = points[p + 1];
                
                positions[positionIndex++] = point1.x;
                positions[positionIndex++] = point1.y;
                positions[positionIndex++] = point1.z;
                positions[positionIndex++] = point2.x;
                positions[positionIndex++] = point2.y;
                positions[positionIndex++] = point2.z;

                // Actualizar colores con degradado
                const intensity1 = 1 - (p / points.length);
                const intensity2 = 1 - ((p + 1) / points.length);
                
                colors[colorIndex++] = intensity1;
                colors[colorIndex++] = intensity1;
                colors[colorIndex++] = intensity1;
                colors[colorIndex++] = intensity2;
                colors[colorIndex++] = intensity2;
                colors[colorIndex++] = intensity2;
            }
        }

        this.connectionLines.geometry.attributes.position.needsUpdate = true;
        this.connectionLines.geometry.attributes.color.needsUpdate = true;
    }

    updateSpecificConnections() {
        // Encontrar conexiones que necesitan ser removidas
        const connectionsToRemove = [];
        for (let i = 0; i < this.connectionPairs.length; i++) {
            const pair = this.connectionPairs[i];
            const startNeuron = this.neurons[pair.startIndex];
            const endNeuron = this.neurons[pair.endIndex];
            const distance = startNeuron.position.distanceTo(endNeuron.position);
            
            if (distance < this.minConnectionDistance || distance > this.maxConnectionDistance) {
                connectionsToRemove.push(i);
            }
        }

        // Encontrar nuevas conexiones posibles
        const newConnections = [];
        for (let i = 0; i < this.neurons.length; i++) {
            const neuron = this.neurons[i];
            if (neuron.connections.length < this.connectionCount) {
                for (let j = 0; j < this.neurons.length; j++) {
                    if (i !== j && !neuron.connections.includes(j)) {
                        const distance = neuron.position.distanceTo(this.neurons[j].position);
                        if (distance >= this.minConnectionDistance && distance <= this.maxConnectionDistance) {
                            // Verificar que la otra neurona también puede conectarse
                            const targetNeuron = this.neurons[j];
                            if (targetNeuron.connections.length < this.connectionCount) {
                                newConnections.push({
                                    startIndex: i,
                                    endIndex: j,
                                    distance: distance
                                });
                            }
                        }
                    }
                }
            }
        }

        // Ordenar nuevas conexiones por distancia
        newConnections.sort((a, b) => a.distance - b.distance);

        // Remover conexiones inválidas
        for (let i = connectionsToRemove.length - 1; i >= 0; i--) {
            const indexToRemove = connectionsToRemove[i];
            const pair = this.connectionPairs[indexToRemove];
            
            // Remover de las conexiones de las neuronas
            const startNeuron = this.neurons[pair.startIndex];
            const endNeuron = this.neurons[pair.endIndex];
            startNeuron.connections = startNeuron.connections.filter(conn => conn !== pair.endIndex);
            endNeuron.connections = endNeuron.connections.filter(conn => conn !== pair.startIndex);
            
            // Remover de los arrays
            this.connectionPairs.splice(indexToRemove, 1);
            this.connectionCurvatures.splice(indexToRemove, 1);
            this.connectionCurves.splice(indexToRemove, 1);
        }

        // Agregar nuevas conexiones
        for (let i = 0; i < newConnections.length; i++) {
            const newConn = newConnections[i];
            const startNeuron = this.neurons[newConn.startIndex];
            const endNeuron = this.neurons[newConn.endIndex];
            
            // Verificar que aún no están conectadas
            if (!startNeuron.connections.includes(newConn.endIndex) && 
                !endNeuron.connections.includes(newConn.startIndex)) {
                
                startNeuron.connections.push(newConn.endIndex);
                endNeuron.connections.push(newConn.startIndex);
                
                // Generar curvatura fija para esta conexión
                const curvature = {
                    curveAmount: (Math.random() - 0.5) * 0.8,
                    perpendicular: new THREE.Vector3(
                        Math.random() - 0.5,
                        Math.random() - 0.5,
                        Math.random() - 0.5
                    ).normalize()
                };
                this.connectionCurvatures.push(curvature);

                // Crear curva inicial
                const curve = this.createSmoothConnection(startNeuron.position, endNeuron.position, curvature);
                this.connectionCurves.push(curve);
                
                this.connectionPairs.push({
                    startIndex: newConn.startIndex,
                    endIndex: newConn.endIndex
                });
            }
        }

        // Recrear geometría con las nuevas conexiones
        this.recreateConnectionGeometry();
    }

    recreateConnectionGeometry() {
        // Limpiar arrays
        this.connectionPositions = [];
        this.connectionColors = [];

        // Recrear geometría para todas las conexiones
        for (let i = 0; i < this.connectionPairs.length; i++) {
            const pair = this.connectionPairs[i];
            const startNeuron = this.neurons[pair.startIndex];
            const endNeuron = this.neurons[pair.endIndex];
            const curvature = this.connectionCurvatures[i];

            const curve = this.createSmoothConnection(startNeuron.position, endNeuron.position, curvature);
            this.connectionCurves[i] = curve;
            
            const points = curve.getPoints(30);

            // Agregar puntos de la curva
            for (let p = 0; p < points.length - 1; p++) {
                const point1 = points[p];
                const point2 = points[p + 1];
                
                this.connectionPositions.push(
                    point1.x, point1.y, point1.z,
                    point2.x, point2.y, point2.z
                );

                // Color degradado de la línea
                const intensity1 = 1 - (p / points.length);
                const intensity2 = 1 - ((p + 1) / points.length);
                
                this.connectionColors.push(
                    intensity1, intensity1, intensity1,
                    intensity2, intensity2, intensity2
                );
            }
        }

        // Actualizar geometría
        this.connectionGeometry.setAttribute('position', 
            new THREE.Float32BufferAttribute(this.connectionPositions, 3));
        this.connectionGeometry.setAttribute('color', 
            new THREE.Float32BufferAttribute(this.connectionColors, 3));
    }

    checkAndUpdateConnections() {
        this.connectionUpdateCounter++;
        
        // Actualizar conexiones cada cierto número de frames para optimizar rendimiento
        if (this.connectionUpdateCounter >= this.connectionUpdateInterval) {
            this.connectionUpdateCounter = 0;
            
            // Verificar si alguna conexión necesita ser actualizada
            let needsUpdate = false;
            
            for (let i = 0; i < this.connectionPairs.length; i++) {
                const pair = this.connectionPairs[i];
                const startNeuron = this.neurons[pair.startIndex];
                const endNeuron = this.neurons[pair.endIndex];
                const distance = startNeuron.position.distanceTo(endNeuron.position);
                
                // Si la distancia está fuera del rango válido, marcar para actualizar
                if (distance < this.minConnectionDistance || distance > this.maxConnectionDistance) {
                    needsUpdate = true;
                    break;
                }
            }
            
            // También verificar si hay nuevas conexiones posibles
            for (let i = 0; i < this.neurons.length; i++) {
                const neuron = this.neurons[i];
                if (neuron.connections.length < this.connectionCount) {
                    // Buscar neuronas cercanas que no estén conectadas
                    for (let j = 0; j < this.neurons.length; j++) {
                        if (i !== j && !neuron.connections.includes(j)) {
                            const distance = neuron.position.distanceTo(this.neurons[j].position);
                            if (distance >= this.minConnectionDistance && distance <= this.maxConnectionDistance) {
                                needsUpdate = true;
                                break;
                            }
                        }
                    }
                }
            }
            
            if (needsUpdate) {
                this.updateSpecificConnections();
            }
        }
    }

    createSmoothConnection(startPoint, endPoint, curvature) {
        // Crear curva suave entre dos puntos con curvatura fija
        const midPoint = new THREE.Vector3();
        midPoint.addVectors(startPoint, endPoint);
        midPoint.multiplyScalar(0.5);
        
        // Usar curvatura fija en lugar de aleatoria
        const direction = new THREE.Vector3();
        direction.subVectors(endPoint, startPoint);
        const perpendicular = curvature.perpendicular.clone();
        
        // Asegurar que el perpendicular sea perpendicular a la dirección
        perpendicular.crossVectors(direction, perpendicular);
        perpendicular.crossVectors(perpendicular, direction);
        perpendicular.normalize();
        
        // Aplicar curvatura fija
        midPoint.add(perpendicular.multiplyScalar(curvature.curveAmount * direction.length()));
        
        // Agregar puntos de control adicionales para más complejidad
        const controlPoint1 = new THREE.Vector3();
        controlPoint1.copy(startPoint);
        controlPoint1.add(direction.clone().multiplyScalar(0.3));
        controlPoint1.add(perpendicular.clone().multiplyScalar(curvature.curveAmount * 0.5 * direction.length()));
        
        const controlPoint2 = new THREE.Vector3();
        controlPoint2.copy(endPoint);
        controlPoint2.sub(direction.clone().multiplyScalar(0.3));
        controlPoint2.add(perpendicular.clone().multiplyScalar(-curvature.curveAmount * 0.5 * direction.length()));
        
        // Crear curva cúbica de Bezier para más complejidad
        const curve = new THREE.CubicBezierCurve3(startPoint, controlPoint1, controlPoint2, endPoint);
        return curve;
    }

    setupTravelingPoints() {
        // Limpiar puntos viajeros existentes
        for (let i = 0; i < this.travelingPoints.length; i++) {
            this.scene.remove(this.travelingPoints[i].mesh);
        }
        
        // Crear puntos que viajan por las conexiones
        this.travelingPoints = [];
        
        // Crear geometría para los puntos viajeros
        const pointGeometry = new THREE.SphereGeometry(0.15, 8, 8);
        const pointMaterial = new THREE.MeshBasicMaterial({
            color: this.travelingPointColor, // Color personalizable
            transparent: true,
            opacity: 0.8
        });

        // Crear múltiples puntos viajeros
        for (let i = 0; i < 20; i++) { // Reducido a 20 puntos
            const point = new THREE.Mesh(pointGeometry, pointMaterial);
            this.scene.add(point);
            
            // Configurar punto viajero
            const travelingPoint = {
                mesh: point,
                progress: Math.random(), // Posición inicial aleatoria
                speed: 0.5 + Math.random() * 1.0, // Velocidad aleatoria
                connectionIndex: Math.floor(Math.random() * this.connectionCurves.length),
                curve: null,
                phase: Math.random() * Math.PI * 2
            };
            
            this.travelingPoints.push(travelingPoint);
        }
    }

    setupEventListeners() {
        // Eventos de ventana
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Eventos de mouse para hover
        this.renderer.domElement.addEventListener('mousemove', (event) => this.onMouseMove(event));
        this.renderer.domElement.addEventListener('mouseleave', () => this.onMouseLeave());

        // Eventos de controles - solo actualizar valores pendientes
        document.getElementById('neuronCount').addEventListener('input', (e) => {
            this.pendingNeuronCount = parseInt(e.target.value);
            document.getElementById('neuronCountValue').textContent = `${this.pendingNeuronCount} neurons`;
            this.updateStatus('Pending changes - Press "Apply Changes"');
        });

        document.getElementById('connectionCount').addEventListener('input', (e) => {
            this.pendingConnectionCount = parseInt(e.target.value);
            document.getElementById('connectionCountValue').textContent = `${this.pendingConnectionCount} connections`;
            this.updateStatus('Pending changes - Press "Apply Changes"');
        });

        document.getElementById('animationSpeed').addEventListener('input', (e) => {
            this.pendingAnimationSpeed = parseFloat(e.target.value);
            document.getElementById('animationSpeedValue').textContent = `${this.pendingAnimationSpeed.toFixed(1)}x`;
            // La velocidad de animación se aplica inmediatamente
            this.animationSpeed = this.pendingAnimationSpeed;
        });

        // Evento del botón Save
        document.getElementById('saveButton').addEventListener('click', () => {
            this.applyChanges();
        });
    }

    updateStatus(message) {
        const statusElement = document.getElementById('status');
        if (statusElement) {
            statusElement.textContent = message;
        }
    }

    async applyChanges() {
        if (this.isProcessing) return;

        this.isProcessing = true;
        const saveButton = document.getElementById('saveButton');
        saveButton.disabled = true;
        saveButton.classList.add('processing');
        saveButton.textContent = '⏳ Processing...';
        this.updateStatus('Processing changes...');

        try {
            // Aplicar cambios de neuronas
            if (this.pendingNeuronCount !== this.neuronCount) {
                this.neuronCount = this.pendingNeuronCount;
                this.connectionCount = this.pendingConnectionCount;
                
                // Procesar en chunks para evitar bloqueo
                await this.processNeuronUpdate();
            } else if (this.pendingConnectionCount !== this.connectionCount) {
                this.connectionCount = this.pendingConnectionCount;
                await this.processConnectionUpdate();
            }

            this.updateStatus('Changes successfully applied');
        } catch (error) {
            console.error('Error applying changes:', error);
            this.updateStatus('Error applying changes');
        } finally {
            this.isProcessing = false;
            saveButton.disabled = false;
            saveButton.classList.remove('processing');
            saveButton.textContent = '💾 Apply Changes';
        }
    }

    async processNeuronUpdate() {
        return new Promise((resolve) => {
            // Mostrar loading
            const loading = document.getElementById('loading');
            loading.style.display = 'block';
            loading.innerHTML = `
                <div class="spinner"></div>
                <div>Updating ${this.neuronCount} neurons...</div>
            `;

            // Procesar en el siguiente frame para evitar bloqueo
            requestAnimationFrame(() => {
                // Recrear neuronas
                this.scene.remove(this.neuronInstances);
                
                this.neuronInstances = new THREE.InstancedMesh(
                    this.neuronGeometry,
                    this.neuronMaterial,
                    this.neuronCount
                );
                this.neuronInstances.castShadow = true;
                this.scene.add(this.neuronInstances);

                this.generateNeuronPositions();
                this.createConnections();
                this.setupTravelingPoints();

                // Ocultar loading
                loading.style.display = 'none';
                resolve();
            });
        });
    }

    async processConnectionUpdate() {
        return new Promise((resolve) => {
            requestAnimationFrame(() => {
                this.createConnections();
                this.setupTravelingPoints();
                resolve();
            });
        });
    }

    setupStats() {
        this.stats = new Stats();
        this.stats.dom.style.position = 'absolute';
        this.stats.dom.style.top = '0px';
        this.stats.dom.style.left = 'auto';
        this.stats.dom.style.right = '0px';
        document.getElementById('stats').appendChild(this.stats.dom);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObject(this.neuronInstances);

        if (intersects.length > 0) {
            const instanceId = intersects[0].instanceId;
            if (this.hoveredNeuron !== instanceId) {
                this.hoveredNeuron = instanceId;
                this.targetHoverScale = 1.8; // Objetivo más grande
            }
        } else {
            if (this.hoveredNeuron !== null) {
                this.hoveredNeuron = null;
                this.targetHoverScale = 1.0; // Volver al tamaño normal
            }
        }
    }

    onMouseLeave() {
        this.hoveredNeuron = null;
        this.targetHoverScale = 1.0;
    }

    updateNeuronHover() {
        // Interpolación suave para el hover
        this.hoverScale += (this.targetHoverScale - this.hoverScale) * this.hoverLerpFactor;
        
        const matrix = new THREE.Matrix4();
        
        for (let i = 0; i < this.neurons.length; i++) {
            const neuron = this.neurons[i];
            let scale = 1.0;

            if (i === this.hoveredNeuron) {
                scale = this.hoverScale; // Usar escala interpolada
            }

            matrix.compose(
                neuron.position,
                new THREE.Quaternion(),
                new THREE.Vector3(scale, scale, scale)
            );
            this.neuronInstances.setMatrixAt(i, matrix);
        }

        this.neuronInstances.instanceMatrix.needsUpdate = true;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.time += 0.016 * this.animationSpeed;

        // Animar neuronas
        this.animateNeurons();

        // Actualizar hover
        this.updateNeuronHover();

        // Verificar y actualizar conexiones dinámicamente
        this.checkAndUpdateConnections();

        // Actualizar conexiones dinámicamente
        this.updateConnections();

        // Animar puntos viajeros
        this.animateTravelingPoints();

        // Actualizar controles
        this.controls.update();

        // Renderizar
        this.renderer.render(this.scene, this.camera);

        // Actualizar stats
        if (this.stats) {
            this.stats.update();
        }
    }

    animateNeurons() {
        const matrix = new THREE.Matrix4();
        
        for (let i = 0; i < this.neurons.length; i++) {
            const neuron = this.neurons[i];
            
            // Movimiento suave
            neuron.position.add(neuron.velocity);
            
            // Mantener dentro de la esfera del cerebro
            const distanceFromCenter = neuron.position.length();
            if (distanceFromCenter > this.brainRadius * 0.9) {
                const direction = neuron.position.clone().normalize();
                neuron.position.copy(direction.multiplyScalar(this.brainRadius * 0.9));
                neuron.velocity.multiplyScalar(-0.3); // Rebote más suave
            }

            // Efecto de respiración (pulsación) - más sutil
            const pulse = Math.sin(this.time + neuron.pulsePhase) * 0.05 + 1.0;
            const scale = (i === this.hoveredNeuron) ? this.hoverScale : pulse;

            // Aplicar transformación
            matrix.compose(
                neuron.position,
                new THREE.Quaternion(),
                new THREE.Vector3(scale, scale, scale)
            );
            this.neuronInstances.setMatrixAt(i, matrix);
        }

        this.neuronInstances.instanceMatrix.needsUpdate = true;
    }

    animateTravelingPoints() {
        // Animar puntos que viajan por las conexiones
        for (let i = 0; i < this.travelingPoints.length; i++) {
            const point = this.travelingPoints[i];
            
            // Actualizar progreso
            point.progress += point.speed * 0.01 * this.animationSpeed;
            
            // Si el punto llega al final, reiniciar
            if (point.progress >= 1.0) {
                point.progress = 0;
                // Cambiar a una nueva conexión aleatoria
                if (this.connectionCurves.length > 0) {
                    point.connectionIndex = Math.floor(Math.random() * this.connectionCurves.length);
                }
            }
            
            // Encontrar la conexión actual
            if (this.connectionCurves.length > 0 && point.connectionIndex < this.connectionCurves.length) {
                const curve = this.connectionCurves[point.connectionIndex];
                
                // Obtener posición en la curva
                const position = curve.getPointAt(point.progress);
                point.mesh.position.copy(position);
                
                // Efecto de pulso para el punto
                const pulse = Math.sin(this.time * 3 + point.phase) * 0.1 + 1.0;
                point.mesh.scale.setScalar(pulse);
                
                // Cambiar opacidad basada en la posición
                const opacity = Math.sin(point.progress * Math.PI) * 0.5 + 0.5;
                point.mesh.material.opacity = opacity;
            }
        }
    }
}

// Inicializar la aplicación cuando se cargue la página
window.addEventListener('load', () => {
    new Brain3D();
}); 