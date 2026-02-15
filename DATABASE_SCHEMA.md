# Database Schema

This project uses MongoDB with Mongoose. I currently have two main collections: `users` and `contents`.

## 1) User Model (`users`)

Source: `/Users/rounakneogy/Desktop/Project/backend/src/models/User.js`

```js
{
  email: { 
    type: String, 
    unique: true, 
    required: true, 
    lowercase: true, 
    trim: true, 
    index: true 
    },
  passwordHash: { 
    type: String, 
    required: true 
  }
}
```

### Notes
- `email` is unique and indexed for fast login lookup.
- I store only `passwordHash` (bcrypt hash), never raw password.
- Mongoose timestamps are enabled (`createdAt`, `updatedAt`).

## 2) Content Model (`contents`)

Source: `/Users/rounakneogy/Desktop/Project/backend/src/models/Content.js`

```js
{
  publicId: { 
    type: String, 
    unique: true, 
    index: true, 
    required: true 
  },
  ownerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    index: true 
  },
  type: { 
    type: String, 
    enum: ["text", "file"], 
    required: true 
  },
  text: { 
    type: String 
  },
  filePath: { 
    type: String 
  },
  fileName: { 
    type: String 
  },
  mimeType: { 
    type: String 
  },
  size: { 
    type: Number 
  },
  passwordHash: { 
    type: String 
  },
  oneTime: { 
    type: Boolean, 
    default: false 
  },
  maxViews: { 
    type: Number 
  },
  views: { 
    type: Number, 
    default: 0 
  },
  status: { 
    type: String, 
    enum: ["PENDING", "ACTIVE", "EXPIRED"], 
    default: "PENDING", 
    index: true 
  },
  expiresAt: { 
    type: Date, 
    required: true, 
    index: true 
  }
}
```

### Notes
- `publicId` is the share-safe ID used in links (`/v/:publicId`).
- `ownerId` is optional so anonymous uploads are still supported.
- `type` determines whether `text` or file metadata is used.
- `passwordHash` supports password-protected links.
- `oneTime`, `maxViews`, and `views` implement view/download restrictions.
- `status` + `expiresAt` are used by background workers for lifecycle handling.
- Timestamps are enabled (`createdAt`, `updatedAt`).

## Relationships

- `contents.ownerId` references `users._id` (optional one-to-many relationship).
- One user can own many content records.
- Anonymous records have `ownerId = null`/undefined.

## Index Strategy

- `users.email` (unique, indexed)
- `contents.publicId` (unique, indexed)
- `contents.ownerId` (indexed)
- `contents.status` (indexed)
- `contents.expiresAt` (indexed)

These indexes are chosen for:
- auth lookups (`email`)
- public retrieval (`publicId`)
- user dashboard listing (`ownerId`)
- expiry sweep and worker jobs (`status`, `expiresAt`)
