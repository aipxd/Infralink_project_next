import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { getAttachmentUrl } from "@/lib/storage";
import { canViewAttachment } from "@/lib/attachment-access";


export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const { id } = await params;
  const attachmentId = parseInt(id, 10);
  if (isNaN(attachmentId)) return new NextResponse("Tidak ditemukan", { status: 404 });

  const attachment = await prisma.attachment.findUnique({
    where: { id: attachmentId },
    include: { booking: true },
  });
  if (!attachment) return new NextResponse("File lampiran tidak ditemukan.", { status: 404 });

  const isOwner = attachment.booking.userId === user.id;
  if (!canViewAttachment({ kind: attachment.kind, role: user.role, isOwner })) {
    return new NextResponse("Anda tidak memiliki hak untuk mengunduh dokumen ini.", { status: 403 });
  }

  const url = await getAttachmentUrl(attachment.filePath, attachment.fileName);
  return NextResponse.redirect(url);
}