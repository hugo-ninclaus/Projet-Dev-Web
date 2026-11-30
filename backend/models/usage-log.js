import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import Reservation from "./reservation.js";

// Suivi d'usage : sortie (PICKUP) et retour (RETURN) du matériel, avec son état
class UsageLog extends Model { }

UsageLog.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    type: {
        type: DataTypes.ENUM("PICKUP", "RETURN"),
        allowNull: false
    },
    condition: {
        type: DataTypes.ENUM("GOOD", "DAMAGED", "BROKEN"),
        allowNull: false,
        defaultValue: "GOOD"
    },
    comment: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize: connection
});

UsageLog.belongsTo(Reservation, { foreignKey: { name: "reservationId", allowNull: false }, onDelete: "CASCADE" });
Reservation.hasMany(UsageLog, { foreignKey: "reservationId" });

export default UsageLog;
