import { useState, useEffect } from 'react'
import './VariantSelector.css'
import { FiPlus, FiEdit2, FiX, FiCheck } from 'react-icons/fi'

const VariantSelector = ({
    title,
    description,
    selectedItems = [],
    onAddClick,
    onRemoveItem,
    variantType = 'generic',
    availableOptions = []
}) => {
    return (
        <div className="variant-card">
            <div className="variant-card-header">
                <div className="variant-card-info">
                    <h3>{title}</h3>
                    {description && <p className="variant-description">{description}</p>}
                </div>
                <button type="button" className="btn-action-text" onClick={onAddClick}>
                    <FiEdit2 /> {title.includes('Categoría') ? 'Editar categorías' : 'Agregar variantes'}
                </button>
            </div>

            <div className="variant-selected-container">
                {Array.isArray(selectedItems) && selectedItems.length > 0 ? (
                    <div className="variant-badges-list">
                        {selectedItems.map((item, index) => {
                            // Buscar el objeto completo si es solo un valor
                            const option = availableOptions.find(o => o.value === item) || { label: item, value: item };

                            return (
                                <div key={index} className="variant-badge">
                                    {variantType === 'color' && option.hex && (
                                        <span
                                            className="color-dot"
                                            style={{ backgroundColor: option.hex }}
                                        ></span>
                                    )}
                                    <span className="badge-label">{option.label}</span>
                                    <button
                                        type="button"
                                        className="btn-remove-badge"
                                        onClick={() => onRemoveItem(item)}
                                    >
                                        <FiX />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="variant-empty-state" onClick={onAddClick}>
                        <FiPlus className="plus-icon" />
                        <span>Agregar {title.toLowerCase()}</span>
                    </div>
                )}
            </div>
        </div>
    )
}

export default VariantSelector
