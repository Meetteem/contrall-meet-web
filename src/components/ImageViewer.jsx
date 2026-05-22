import React, { useEffect } from "react";

const ImageViewer = ({ images = [], currentIndex = 0, onClose, meta }) => {
    const [index, setIndex] = React.useState(currentIndex);

    const next = () => { if (index < images.length - 1) setIndex(index + 1); };
    const prev = () => { if (index > 0) setIndex(index - 1); };

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "ArrowRight") next();
            if (e.key === "ArrowLeft") prev();
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [index]);

    if (!images.length) return null;

    return (
        <div style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.95)',
            zIndex: 9999,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center'
        }}>
            {/* Close */}
            <button
                onClick={onClose}
                style={{
                    position: 'absolute', top: '20px', right: '24px',
                    width: '40px', height: '40px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '50%',
                    color: 'white', fontSize: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 0.15s ease'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            >
                ×
            </button>

            {/* Image */}
            <img
                src={images[index]}
                alt=""
                style={{
                    maxHeight: '80vh', maxWidth: '88vw',
                    borderRadius: '8px',
                    boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
                    objectFit: 'contain'
                }}
            />

            {/* Navigation */}
            {images.length > 1 && (
                <>
                    <button onClick={prev}
                        style={{
                            position: 'absolute', left: '20px',
                            width: '48px', height: '48px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '50%',
                            color: 'white', fontSize: '22px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer',
                            opacity: index === 0 ? 0.3 : 1,
                            transition: 'all 0.15s ease'
                        }}
                    >‹</button>
                    <button onClick={next}
                        style={{
                            position: 'absolute', right: '20px',
                            width: '48px', height: '48px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '50%',
                            color: 'white', fontSize: '22px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer',
                            opacity: index === images.length - 1 ? 0.3 : 1,
                            transition: 'all 0.15s ease'
                        }}
                    >›</button>
                </>
            )}

            {/* Bottom bar */}
            <div style={{
                position: 'absolute', bottom: '20px',
                display: 'flex', alignItems: 'center', gap: '16px'
            }}>
                {meta && (
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                        {meta.name} · {new Date(meta.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                )}

                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: '500' }}>
                    {index + 1} / {images.length}
                </span>

                <a href={images[index]} download target="_blank" rel="noreferrer"
                    style={{
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'white', fontSize: '12px',
                        padding: '6px 14px', borderRadius: '6px',
                        textDecoration: 'none', fontWeight: '500',
                        transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                    Download
                </a>
            </div>
        </div>
    );
};

export default ImageViewer;
