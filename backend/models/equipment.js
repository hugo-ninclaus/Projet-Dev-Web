import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import Category from "./category.js";

class Equipment extends Model { }

Equipment.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    brand: {
        type: DataTypes.STRING,
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    // Nom du fichier de la photo, rangée dans frontend/public/images (ex : "dell-xps-13.jpg")
    image: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
            is: /^[a-z0-9._-]+\.(jpg|jpeg|png|webp)$/i
        }
    },
    // prix de location par jour, en euros
    dailyPrice: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            isInt: true,
            min: 0
        }
    },
    status: {
        type: DataTypes.ENUM("AVAILABLE", "MAINTENANCE", "RETIRED"),
        allowNull: false,
        defaultValue: "AVAILABLE"
    }
}, {
    sequelize: connection,
    tableName: "Equipments"
});

// Un matériel appartient à une catégorie (on ne peut pas supprimer une catégorie utilisée)
Equipment.belongsTo(Category, { foreignKey: { name: "categoryId", allowNull: false }, onDelete: "RESTRICT" });
Category.hasMany(Equipment, { foreignKey: "categoryId" });

export default Equipment;
