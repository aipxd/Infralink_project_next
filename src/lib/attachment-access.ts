import { AttachmentKind, Role } from "@prisma/client";

export const canViewAttachment = (params: {
    kind: AttachmentKind;
    role: Role;
    isOwner: boolean;
}): boolean => {
    const { kind, role, isOwner } = params;
    const isStaff = role === "APPROVER" || role === "ADMIN";

    switch (kind) {
        case "SURAT_PERMOHONAN":
            isOwner || isStaff;
        case "SURAT_PERSETUJUAN":
            isOwner || isStaff;
        case "LAPORAN_PENGGUNAAN":
            isStaff;
        default:
            return false;
    }
}