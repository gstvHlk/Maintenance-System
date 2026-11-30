const supabase = require("../config/supabase");

const BUCKET = process.env.SUPABASE_BUCKET || "equipments";

async function uploadEquipmentPhoto(equipmentId, file){
    const extension = file.originalname.split(".").pop();
    const path = `equipment-${equipmentId}-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file.buffer, {
            contentType: file.mimetype,
            upsert: true
        });

    if (error) {
        throw new Error("Falha ao enviar a foto: " + error.message);
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
};

module.exports = {
    uploadEquipmentPhoto
};
