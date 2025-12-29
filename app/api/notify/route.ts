import { NextRequest, NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validation/contact-form-schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validatedData = contactFormSchema.parse(body);

    console.log("=== Coffee Notify - New Notification Request ===");
    console.log("Timestamp:", new Date().toISOString());
    console.log("User Information:");
    console.log(
      "  Name:",
      `${validatedData.firstName} ${validatedData.lastName}`
    );
    console.log("  Email:", validatedData.email);
    console.log("  Phone:", validatedData.phone || "Not provided");
    console.log("  Address:");
    console.log("    Street:", validatedData.streetAddress);
    console.log("    Zip Code:", validatedData.zipCode || "Not provided");
    console.log("    City:", validatedData.city);
    console.log("    State:", validatedData.state);
    console.log("===============================================");

    return NextResponse.json(
      {
        message: "Notification request received successfully",
        success: true,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error processing notification request:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        {
          message: "Invalid form data",
          error: error.message,
          success: false,
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        message: "Failed to process notification request",
        error: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 }
    );
  }
}
