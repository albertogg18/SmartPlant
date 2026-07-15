import mongoose from 'mongoose'

/**
 * Establishes a connection to the MongoDB database.
 */
const connectDatabase = async (): Promise<void> => {
    try {
        const uri = process.env.MONGODB_URI
        
        // TypeScript safety check: ensure the URI exists before trying to connect
        if (!uri) {
            throw new Error('MONGODB_URI is not defined in the environment variables.')
        }

        await mongoose.connect(uri)
        console.log('Successfully connected to MongoDB.')
    } catch (error) {
        console.error('Error connecting to MongoDB:', error)
        // Exit process with failure
        process.exit(1)
    }
}

export default connectDatabase