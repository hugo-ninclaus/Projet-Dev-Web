import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";
import Equipment from "./equipment.js";

class Reservation extends Model { }

Reservation.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isDate: true
        }
    },
    endDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isDate: true
        }
    },
    status: {
        type: DataTypes.ENUM("PENDING", "APPROVED", "REJECTED", "CANCELLED", "IN_PROGRESS", "RETURNED"),
        allowNull: false,
        defaultValue: "PENDING"
    },
    comment: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize: connection
});

Reservation.belongsTo(User, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
User.hasMany(Reservation, { foreignKey: "userId" });

Reservation.belongsTo(Equipment, { foreignKey: { name: "equipmentId", allowNull: false }, onDelete: "CASCADE" });
Equipment.hasMany(Reservation, { foreignKey: "equipmentId" });

export default Reservation;
