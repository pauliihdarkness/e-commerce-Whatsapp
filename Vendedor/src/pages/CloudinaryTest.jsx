import { useState } from 'react'
import { uploadImageToCloudinary } from '../services/cloudinaryService'
import { useAuth } from '../context/AuthContext'
import './CloudinaryTest.css'

function CloudinaryTest() {
    const { user, business } = useAuth()
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState(null)
    const [error, setError] = useState(null)
    const [dragging, setDragging] = useState(false)
    const [preview, setPreview] = useState(null)

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]
        if (selectedFile) {
            setFile(selectedFile)
            setPreview(URL.createObjectURL(selectedFile))
            setResult(null)
            setError(null)
        }
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        setDragging(true)
    }

    const handleDragLeave = () => {
        setDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragging(false)
        const droppedFile = e.dataTransfer.files[0]
        if (droppedFile && droppedFile.type.startsWith('image/')) {
            setFile(droppedFile)
            setPreview(URL.createObjectURL(droppedFile))
            setResult(null)
            setError(null)
        } else {
            alert('Por favor, suelta un archivo de imagen válido.')
        }
    }

    const handleUpload = async () => {
        if (!file) {
            alert('Selecciona un archivo primero')
            return
        }

        setUploading(true)
        setError(null)

        try {
            const businessName = business?.slug || business?.name || 'Mi-tienda-2026'
            const uid = user?.uid || 'admin'

            console.log('--- Iniciando Test de Subida ---')
            console.log('Negocio:', businessName)
            console.log('UID:', uid)

            const url = await uploadImageToCloudinary(
                file,
                uid,
                'test-product',
                'test-id',
                businessName
            )

            setResult({
                url,
                businessName,
                uid,
                path: url.split('/upload/v')[1] || url.split('/upload/')[1]
            })
        } catch (err) {
            setError(err.message)
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="cloudinary-test-container">
            <header className="cloudinary-test-header">
                <h2>🧪 Test de Subida Cloudinary</h2>
                <p>Verifica la jerarquía de carpetas y el almacenamiento multi-tenant.</p>
            </header>

            <div className="config-card">
                <h4>Configuración Actual</h4>
                <div className="config-info">
                    <div className="info-item">
                        <span className="info-label">Negocio Activo</span>
                        <span className="info-value">{business?.name || 'No detectado'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Slug (Carpeta Raíz)</span>
                        <span className="info-value">{business?.slug || 'mi-tienda-2026'}</span>
                    </div>
                </div>
            </div>

            <div
                className={`upload-zone ${dragging ? 'dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div className="file-input-wrapper">
                    <input type="file" onChange={handleFileChange} accept="image/*" id="test-file-input" />
                </div>

                {preview && !result && (
                    <div className="local-preview-overlay">
                        <img src={preview} alt="Vista previa local" />
                        <div className="preview-badge">Listo para subir</div>
                    </div>
                )}

                <div className="drag-drop-hint" style={{ color: '#94a3b8', marginBottom: '1rem', fontSize: '0.9rem', position: 'relative', zIndex: 3 }}>
                    {file ? `Archivo seleccionado: ${file.name}` : 'O arrastra y suelta tu imagen aquí'}
                </div>
                <button
                    className="premium-btn"
                    onClick={handleUpload}
                    disabled={uploading || !file}
                >
                    {uploading ? 'Procesando...' : 'Subir Imagen de Prueba'}
                </button>
            </div>

            {error && (
                <div className="status-box error">
                    <strong>❌ Error:</strong> {error}
                </div>
            )}

            {result && (
                <div className="status-box success">
                    <div className="success-header">
                        <span style={{ fontSize: '1.5rem' }}>✅</span>
                        <h3>¡Subido con éxito!</h3>
                    </div>

                    <div className="result-details">
                        <p><strong>URL Pública:</strong> <a href={result.url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>{result.url}</a></p>

                        <div className="path-preview">
                            <span className="info-label">JERARQUÍA DE CARPETAS EN CLOUDINARY:</span>
                            <div className="path-code">
                                {result.businessName} / products / test-product / [archivo].jpg
                            </div>
                        </div>
                    </div>

                    <div className="image-preview-container">
                        <img src={result.url} alt="Test Result" />
                    </div>
                </div>
            )}
        </div>
    )
}

export default CloudinaryTest
