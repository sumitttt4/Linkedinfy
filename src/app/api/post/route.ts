import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { content } = await request.json();

        if (!content || typeof content !== "string") {
            return NextResponse.json(
                { error: "Please provide content to post" },
                { status: 400 }
            );
        }

        const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
        let linkedinUrn = process.env.LINKEDIN_URN;

        if (!accessToken) {
            return NextResponse.json(
                { error: "LinkedIn access token not configured" },
                { status: 500 }
            );
        }

        // If no URN provided, try to fetch it from the API
        if (!linkedinUrn) {
            console.log("No URN configured, fetching from LinkedIn API...");

            const profileResponse = await fetch("https://api.linkedin.com/v2/me", {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (profileResponse.ok) {
                const profile = await profileResponse.json();
                linkedinUrn = `urn:li:person:${profile.id}`;
                console.log("Fetched URN:", linkedinUrn);
            } else {
                const errorText = await profileResponse.text();
                console.error("Failed to fetch profile:", errorText);
                return NextResponse.json(
                    { error: "Could not get LinkedIn profile. Add LINKEDIN_URN to .env.local manually." },
                    { status: 500 }
                );
            }
        }

        console.log("Posting to LinkedIn with URN:", linkedinUrn);

        // Create the post using LinkedIn UGC Post API
        const postResponse = await fetch("https://api.linkedin.com/v2/ugcPosts", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
                "X-Restli-Protocol-Version": "2.0.0",
            },
            body: JSON.stringify({
                author: linkedinUrn,
                lifecycleState: "PUBLISHED",
                specificContent: {
                    "com.linkedin.ugc.ShareContent": {
                        shareCommentary: {
                            text: content,
                        },
                        shareMediaCategory: "NONE",
                    },
                },
                visibility: {
                    "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
                },
            }),
        });

        if (!postResponse.ok) {
            const error = await postResponse.text();
            console.error("Post creation error:", error);

            // Parse error for user-friendly message
            try {
                const errorObj = JSON.parse(error);
                if (errorObj.message) {
                    return NextResponse.json(
                        { error: errorObj.message },
                        { status: postResponse.status }
                    );
                }
            } catch {
                // Not JSON, use generic error
            }

            return NextResponse.json(
                { error: "Failed to create LinkedIn post. Check your token has 'w_member_social' scope." },
                { status: 500 }
            );
        }

        const postData = await postResponse.json();

        return NextResponse.json({
            success: true,
            postId: postData.id,
            message: "Successfully posted to LinkedIn!",
        });
    } catch (error) {
        console.error("Post error:", error);
        return NextResponse.json(
            { error: "Failed to post to LinkedIn" },
            { status: 500 }
        );
    }
}
