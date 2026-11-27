// Affiche la photo d'un matériel. Les photos sont rangées dans frontend/public/images
// et en base on garde seulement le nom du fichier (ex : "dell-xps-13.jpg").
// S'il n'y a pas de photo, ou si le fichier n'existe pas, on affiche une image par défaut.
const PLACEHOLDER = "/images/placeholder.svg";

export default function EquipmentImage({ image, className, alt = "" }) {
    function handleError(event) {
        // évite de boucler si l'image par défaut est elle-même introuvable
        if (!event.currentTarget.src.endsWith(PLACEHOLDER)) {
            event.currentTarget.src = PLACEHOLDER;
        }
    }

    return <img
        className={className}
        src={image ? "/images/" + image : PLACEHOLDER}
        alt={alt}
        onError={handleError}
    />
}
