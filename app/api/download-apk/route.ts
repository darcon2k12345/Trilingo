import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const apkPath = path.join(process.cwd(), "android", "dist", "Trilingo.apk");

  if (!fs.existsSync(apkPath)) {
    return NextResponse.json(
      { error: "Trilingo.apk has not been built yet. Run npm run build:apk." },
      { status: 404 }
    );
  }

  const fileBuffer = fs.readFileSync(apkPath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition": 'attachment; filename="Trilingo.apk"',
      "Content-Length": String(fileBuffer.byteLength),
      "Cache-Control": "no-store",
    },
  });
}
