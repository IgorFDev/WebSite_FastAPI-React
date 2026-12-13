import type { ReactNode } from "react"
import { useBodyScrollLock } from "../../../../hooks/useBodyScrollLock"
import "./UniversalModal.css"

interface UniversalModalProps {
    isOpen: boolean
    title: string
    children: ReactNode
    onClose: () => void
}


function UniversalModal({
    isOpen,
    title,
    children,
    onClose
}: UniversalModalProps) {
    useBodyScrollLock(isOpen);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">

            <div className="modal">
                <div className="modal-header">
                    <h2>{title}</h2>
                </div>

                <div className="modal-body">
                    {children}
                </div>
                <div className="modal-footer">
                    <button onClick={onClose}>Закрыть</button>
                </div>
            </div>
        </div>
    )
}

export default UniversalModal