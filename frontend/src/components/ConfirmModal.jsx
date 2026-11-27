import Button from "./Button";

// Composant générique : fenêtre de confirmation
// <ConfirmModal open={...} message="..." onConfirm={...} onCancel={...} />
export default function ConfirmModal({
    open,
    title = "Confirmation",
    message,
    confirmLabel = "Confirmer",
    onConfirm,
    onCancel
}) {
    if (!open) return null;

    return <div className="modal-backdrop" onClick={onCancel}>
        <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h3>{title}</h3>
            <p>{message}</p>
            <div className="modal-actions">
                <Button content="Annuler" onClick={onCancel} />
                <Button content={confirmLabel} className="danger" onClick={onConfirm} />
            </div>
        </div>
    </div>
}
