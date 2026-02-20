import { useState, useEffect } from 'react'
import styles from './PresenceIndicators.module.css'

const PresenceIndicators = () => {
  const [users, setUsers] = useState([
    { id: 1, name: 'Current User', isActive: true, color: '#4CAF50' },
    { id: 2, name: 'Other User 1', isActive: false, color: '#2196F3' },
    { id: 3, name: 'Other User 2', isActive: false, color: '#FF9800' },
  ])

  // Simulate user activity
  useEffect(() => {
    const interval = setInterval(() => {
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === 1
            ? user
            : {
                ...user,
                isActive: Math.random() > 0.7,
              }
        )
      )
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className={styles.presenceIndicators}
      role="status"
      aria-label="Active users"
    >
      <h3 className={styles.presenceTitle}>Active Users</h3>
      <ul className={styles.userList} role="list">
        {users.map((user) => (
          <li key={user.id} className={styles.userItem} role="listitem">
            <span
              className={`${styles.statusIndicator} ${
                user.isActive ? styles.active : styles.inactive
              }`}
              style={{ backgroundColor: user.color }}
              aria-label={`${user.name} is ${user.isActive ? 'active' : 'inactive'}`}
            />
            <span className={styles.userName}>{user.name}</span>
            {user.isActive && (
              <span className={styles.activeBadge} aria-label="Currently active">
                Active
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default PresenceIndicators


