// @ts-check
import fs from 'fs/promises'
import path from 'path'
import matter from 'front-matter'
import { CLIENT } from '../netlify/util.js'

async function publishPost () {
    const filePath = process.argv[2]
    const apiKey = process.env.BUTTONDOWN_API_KEY

    try {
        // Read the file and parse frontmatter
        const fileContent = await fs.readFile(filePath, 'utf8')
        const { attributes, body } = matter(fileContent)
        const filename = path.basename(filePath, path.extname(filePath))
        const postTitle = (attributes.title ||
            path.basename(filePath, path.extname(filePath)))

        const requestBody = {
            body,
            status: 'about_to_send',  // `status` tells buttondown to send it
            subject: `${postTitle} - ${CLIENT.name}`,
            canonical_url: `https://${CLIENT.domain}/blog/${filename}`,
        }

        const response = await fetch('https://api.buttondown.email/v1/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Token ${apiKey}`
            },
            body: JSON.stringify(requestBody)
        })

        const responseData = await response.json()
        console.log(`Creation Status: ${response.status}`)
        console.log(`Response: ${JSON.stringify(responseData, null, 2)}`)

        if (!response.ok) {
            throw new Error(`API error ${response.status}: ${responseData}`)
        }
    } catch (error) {
        console.error('Error publishing post:', error)
        process.exit(1)
    }
}

publishPost()
