import React from 'react';
import './Blog.css';

const sizeData = [
    { talle: '0', busto: '78-82 cm', cintura: '56-60 cm', cadera: '82-86 cm' },
    { talle: '1', busto: '82-86 cm', cintura: '60-64 cm', cadera: '86-90 cm' },
    { talle: '2', busto: '86-92 cm', cintura: '64-68 cm', cadera: '90-94 cm' },
    { talle: '3', busto: '92-96 cm', cintura: '68-72 cm', cadera: '94-98 cm' },
    { talle: '4', busto: '96-100 cm', cintura: '72-76 cm', cadera: '98-102 cm' },
    { talle: '5', busto: '100-106 cm', cintura: '76-82 cm', cadera: '102-108 cm' },
    { talle: '6', busto: '106-112 cm', cintura: '82-88 cm', cadera: '108-114 cm' },
    { talle: '7', busto: '112-118 cm', cintura: '88-104 cm', cadera: '114-120 cm' },
    { talle: '8', busto: '118-124 cm', cintura: '104-110 cm', cadera: '120-126 cm' },
];

export default function Blog() {
    return (
        <div className="blog-page">
            <section className="blog-hero">
                <h1 className="title">Blog</h1>
                <p className="subtitle">Guía de Talles y Novedades</p>
            </section>

            <div className="blog-content">
                <div className="size-guide-container">
                    <div className="section-header">
                        <span className="section-tag">GUIDE</span>
                        <h2 className="section-title">Guía de Talles</h2>
                        <div className="title-accent"></div>
                    </div>

                    <div className="table-wrapper">
                        <table className="size-table">
                            <thead>
                                <tr>
                                    <th>Talle</th>
                                    <th>Contorno de busto</th>
                                    <th>Contorno de cintura</th>
                                    <th>Contorno de cadera</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sizeData.map((row) => (
                                    <tr key={row.talle}>
                                        <td className="talle-cell" data-label="Talle">{row.talle}</td>
                                        <td data-label="Busto">{row.busto}</td>
                                        <td data-label="Cintura">{row.cintura}</td>
                                        <td data-label="Cadera">{row.cadera}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="size-note">
                        <p>
                            <strong>NOTA:</strong> Se hacen talles más grandes y más chicos que los que aquí
                            figuran a pedido, sin límite de tamaño. Para mayor información, por favor
                            escribí a <a href="mailto:aries.arneses@gmail.com">aries.arneses@gmail.com</a> o
                            por Instagram a <a href="https://instagram.com/aries.arneses" target="_blank" rel="noopener noreferrer">@Aries.Arneses</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
