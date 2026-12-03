// Transforme une erreur Sequelize en { champ: ["message 1", "message 2"] }
export default function formatErrors(error) {
    const errors = {};
    for (const item of error.errors) {
        if (!errors[item.path]) errors[item.path] = [];
        errors[item.path].push(item.message);
    }
    return errors;
}
