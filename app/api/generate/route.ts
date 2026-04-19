import { NextRequest, NextResponse } from 'next/server';

let _client: any = null;
async function getClient() {
  if (!_client) {
    const { default: OpenAI } = await import('openai');
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
  }
  return _client;
}

export async function POST(req: NextRequest) {
  try {
    const { occasion, style, bodyType, season, colorPreference } = await req.json();
    const client = await getClient();

    const prompt = `You are an expert personal stylist and fashion consultant. Create detailed, personalized outfit recommendations for:

**Occasion:** ${occasion || 'General everyday wear'}
**Style Preference:** ${style || 'Casual'}
**Body Type:** ${bodyType || 'Any'}
**Season/Weather:** ${season || 'Any'}
**Color Preference:** ${colorPreference || 'Versatile palette'}

Provide a comprehensive style package:

## COMPLETE OUTFIT RECOMMENDATIONS
Generate 3 distinct outfit options:

### Outfit 1: [Give it a name, e.g. "Urban Sophisticate"]
- **Top:** Specific garment, color, fabric, fit notes
- **Bottom:** Specific garment, color, fabric, fit notes
- **Footwear:** Specific shoes, color, style
- **Outerwear (if applicable):** Jacket/coat suggestion
- **Accessories:** Jewelry, belt, bag, watch, scarf, etc.
- **Total look description & styling tips**

### Outfit 2: [Alternative outfit]
... same breakdown

### Outfit 3: [Statement/Bold option]
... same breakdown

## BODY TYPE FLATTERY NOTES
Specific styling advice for ${bodyType || 'all'} body types:
- Which cuts and fits to prefer
- Which silhouettes to avoid
- Proportion tips (waist definition, shoulder balance, etc.)

## COLOR PALETTE SUGGESTIONS
Recommended color combinations and why they work for this occasion
Include specific hex/pantone color suggestions where helpful

## SEASONAL FABRIC & TEXTILE GUIDE
Which fabrics work best for ${season} weather
Breathability, layering, and weather-proofing tips

## ACCESSORY STYLING GUIDE
How to complete each look with accessories
Mixing metals, bag styles, jewelry metal choices

## STYLE PRO TIPS
3-5 specific styling tricks to elevate each outfit
What to avoid for this specific occasion

Be specific with brand types (not exact brands, but silhouettes like "slim-fit chinos," "A-line midi skirt," "structured blazer").`;

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
