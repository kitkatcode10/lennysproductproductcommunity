import { supabase } from '@/src/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Test basic connection
    const { data, error } = await supabase
      .from('products')
      .select('id, name')
      .limit(1)

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          details: 'Supabase connection failed',
        },
        { status: 500 }
      )
    }

    // Test environment variables
    const envCheck = {
      hasUrl: !!process.env.SUPABASE_URL || !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasAnonKey: !!process.env.SUPABASE_ANON_KEY || !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_KEY,
    }

    return NextResponse.json({
      success: true,
      message: 'Supabase connection successful!',
      data: data || [],
      environment: {
        ...envCheck,
        url: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not set',
        keyType: process.env.SUPABASE_SERVICE_KEY
          ? 'Service Key'
          : process.env.SUPABASE_ANON_KEY
          ? 'Anon Key'
          : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
          ? 'Public Anon Key'
          : 'Not set',
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        details: 'Failed to connect to Supabase',
      },
      { status: 500 }
    )
  }
}

