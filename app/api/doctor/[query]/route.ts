import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";


function escapeRegex(text: string) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request, { params }: { params: Promise<{ query: string }> }) {
    try {
        await dbConnect();
        const { query } = await params;
        const q = (query || "").trim();

        if (!q) {
            return NextResponse.json([], { status: 200 });
        }

        const safeQuery = escapeRegex(q);
        const regex = new RegExp(safeQuery, "i");
        console.info('from api : Making call to: ', regex);

        const results = await Doctor.find(
            {
                $or: [
                    { firstName: { $regex: regex } },
                    { lastName: { $regex: regex } },
                    { specialty: { $regex: regex } },
                    { $expr: { $regexMatch: { input: { $concat: ["$firstName", " ", "$lastName"] }, regex } } },
                ],
                // status: "approved"
            },
            {
                id: 1,
                firstName: 1,
                lastName: 1,
                specialty: 1,
                image: 1,
            }
        ).lean();
        const mapped = results.map((d: any) => ({
            id: d.id,
            name: `${d.firstName} ${d.lastName}`,
            specialty: d.specialty || "General",
            image: d.image,
        }));

        return NextResponse.json(mapped);
    } catch (err) {
        console.error("Doctor search error:", err);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}