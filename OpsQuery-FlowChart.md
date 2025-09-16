# OpsQuery System Flow Chart

## 🔄 Complete OpsQuery System Workflow

```mermaid
flowchart TD
    %% Start Node
    Start([User Login]) --> Auth{Authentication Check}
    
    %% Authentication Flow
    Auth -->|Valid Credentials| RoleCheck{Role Check}
    Auth -->|Invalid| LoginError[Login Error]
    
    %% Role-based Dashboard Access
    RoleCheck -->|operations| OpsDash[Operations Dashboard]
    RoleCheck -->|sales| SalesDash[Sales Dashboard]
    RoleCheck -->|credit| CreditDash[Credit Dashboard]
    RoleCheck -->|admin| AdminDash[Admin Dashboard]
    RoleCheck -->|approval| ApprovalDash[Approval Dashboard]
    
    %% Operations Dashboard Flow (Only team that can CREATE queries)
    OpsDash --> OpsFunctions{Operations Functions}
    OpsFunctions -->|Create Query| SearchApp[Search Application]
    OpsFunctions -->|View Queries| ViewQueries[View All Queries]
    OpsFunctions -->|Archived Chats| ViewArchives[View Chat Archives]
    OpsFunctions -->|Reports| ViewReports[Generate Reports]
    
    %% Query Creation Flow (EXCLUSIVE to Operations)
    SearchApp --> AppFound{Application Found?}
    AppFound -->|Yes| QueryForm[Query Creation Form]
    AppFound -->|No| AppNotFound[Application Not Found]
    
    QueryForm --> SelectTeam{Select Target Team}
    SelectTeam -->|Sales| CreateSalesQuery[Create Sales Query]
    SelectTeam -->|Credit| CreateCreditQuery[Create Credit Query]
    SelectTeam -->|Both| CreateBothQuery[Create Query for Both Teams]
    
    %% Query Processing
    CreateSalesQuery --> QueryCreated[Query Created & Stored]
    CreateCreditQuery --> QueryCreated
    CreateBothQuery --> QueryCreated
    
    QueryCreated --> NotifyTeams[Real-time Notification to Teams]
    NotifyTeams --> UpdateDashboards[Update All Dashboards]
    
    %% Sales Dashboard Flow (VIEW & RESPOND only)
    SalesDash --> SalesFunctions{Sales Functions}
    SalesFunctions -->|View Assigned| ViewSalesQueries[View Sales Queries]
    SalesFunctions -->|Respond| RespondQuery[Respond to Query]
    SalesFunctions -->|Revert| RevertToOps[Revert to Operations]
    SalesFunctions -->|Direct Resolution| DirectResolve[Direct Resolution]
    
    %% Credit Dashboard Flow (VIEW & RESPOND only)
    CreditDash --> CreditFunctions{Credit Functions}
    CreditFunctions -->|View Assigned| ViewCreditQueries[View Credit Queries]
    CreditFunctions -->|Risk Assessment| RiskAssessment[Perform Risk Assessment]
    CreditFunctions -->|Respond| RespondQueryCredit[Respond to Query]
    CreditFunctions -->|Revert| RevertToOpsCredit[Revert to Operations]
    CreditFunctions -->|Direct Resolution| DirectResolveCredit[Direct Resolution]
    
    %% Team Response Flow
    RespondQuery --> ResponseType{Response Type}
    RespondQueryCredit --> ResponseTypeCredit{Response Type}
    
    ResponseType -->|Direct Answer| DirectResponse[Direct Response Sent]
    ResponseType -->|Need Approval| RequestApproval[Request Approval]
    ResponseType -->|Revert| RevertFlow[Revert with Reason]
    
    ResponseTypeCredit -->|Direct Answer| DirectResponseCredit[Direct Response Sent]
    ResponseTypeCredit -->|Need Approval| RequestApprovalCredit[Request Approval]
    ResponseTypeCredit -->|Revert| RevertFlowCredit[Revert with Reason]
    
    %% Approval Workflow
    RequestApproval --> CreateApprovalReq[Create BIZLN Approval Request]
    RequestApprovalCredit --> CreateApprovalReqCredit[Create BIZLN Approval Request]
    
    CreateApprovalReq --> UpdateStatus[Update Query Status to "Waiting for Approval"]
    CreateApprovalReqCredit --> UpdateStatusCredit[Update Query Status to "Waiting for Approval"]
    
    UpdateStatus --> NotifyApprovalTeam[Notify Approval Team]
    UpdateStatusCredit --> NotifyApprovalTeam
    
    %% Approval Dashboard Flow
    ApprovalDash --> ApprovalFunctions{Approval Functions}
    ApprovalFunctions -->|Pending| ViewPending[View Pending Approvals]
    ApprovalFunctions -->|History| ViewHistory[View Approval History]
    ApprovalFunctions -->|Urgent| ViewUrgent[View Urgent Approvals]
    ApprovalFunctions -->|Workflow| ManageWorkflow[Manage Workflow]
    
    ViewPending --> ApprovalDecision{Approval Decision}
    ApprovalDecision -->|Approve| ApproveQuery[Approve Query]
    ApprovalDecision -->|Reject| RejectQuery[Reject Query]
    ApprovalDecision -->|Defer| DeferQuery[Defer Query]
    ApprovalDecision -->|OTC| OTCQuery[Mark as OTC]
    
    %% Resolution Flow
    ApproveQuery --> ArchiveChat[Archive Chat History]
    DeferQuery --> ArchiveChat
    OTCQuery --> ArchiveChat
    DirectResponse --> QueryResolved[Query Resolved]
    DirectResponseCredit --> QueryResolved
    DirectResolve --> QueryResolved
    DirectResolveCredit --> QueryResolved
    
    ArchiveChat --> QueryResolved
    QueryResolved --> UpdateStats[Update Analytics]
    UpdateStats --> NotifyAllTeams[Notify All Teams of Resolution]
    
    %% Revert Flow
    RevertFlow --> BackToPending[Query Back to Pending]
    RevertFlowCredit --> BackToPending
    RejectQuery --> BackToPending
    
    BackToPending --> NotifyOperations[Notify Operations Team]
    NotifyOperations --> OpsDash
    
    %% Admin Dashboard Flow
    AdminDash --> AdminFunctions{Admin Functions}
    AdminFunctions -->|User Management| ManageUsers[Manage Users & Roles]
    AdminFunctions -->|Branch Management| ManageBranches[Manage Branches]
    AdminFunctions -->|Bulk Operations| BulkUpload[Bulk Upload Data]
    AdminFunctions -->|System Config| SystemConfig[System Configuration]
    
    %% Real-time Updates
    NotifyAllTeams --> RealTimeSync[Real-time Dashboard Sync]
    RealTimeSync --> End([Process Complete])
    
    %% Error Handling
    LoginError --> Start
    AppNotFound --> OpsDash
    
    %% Styling
    classDef operationsClass fill:#e1f5fe,stroke:#01579b,stroke-width:3px
    classDef salesClass fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef creditClass fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef approvalClass fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef adminClass fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    classDef queryFlow fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef securityClass fill:#ffebee,stroke:#b71c1c,stroke-width:3px
    
    %% Apply styles
    class OpsDash,QueryForm,CreateSalesQuery,CreateCreditQuery,CreateBothQuery operationsClass
    class SalesDash,RespondQuery,DirectResponse,RequestApproval salesClass
    class CreditDash,RespondQueryCredit,DirectResponseCredit,RequestApprovalCredit creditClass
    class ApprovalDash,ApproveQuery,RejectQuery,DeferQuery,OTCQuery approvalClass
    class AdminDash,ManageUsers,ManageBranches,BulkUpload adminClass
    class QueryCreated,QueryResolved,ArchiveChat,UpdateStats queryFlow
    class Auth,RoleCheck securityClass
```

## 🔒 Security & Access Control Matrix

```mermaid
flowchart LR
    subgraph "Security Layer"
        Auth[Authentication System]
        RoleValidation[Role Validation]
        APIProtection[API Protection]
    end
    
    subgraph "Operations Team (Full Access)"
        OpCreate[✅ Create Queries]
        OpView[✅ View All Queries]  
        OpApproval[✅ Request Approvals]
        OpArchive[✅ View Archives]
    end
    
    subgraph "Sales Team (View & Respond)"
        SalesView[✅ View Assigned Queries]
        SalesRespond[✅ Respond to Queries]
        SalesRevert[✅ Revert Queries]
        SalesNoCreate[❌ Cannot Create Queries]
    end
    
    subgraph "Credit Team (View & Respond)"
        CreditView[✅ View Assigned Queries]
        CreditRisk[✅ Risk Assessment]
        CreditRespond[✅ Respond to Queries]
        CreditNoCreate[❌ Cannot Create Queries]
    end
    
    subgraph "Approval Team (Decision Making)"
        ApprovalReview[✅ Review Requests]
        ApprovalDecide[✅ Approve/Reject/Defer]
        ApprovalHistory[✅ Track Decisions]
        ApprovalNoCreate[❌ Cannot Create Queries]
    end
    
    subgraph "Admin Team (System Management)"
        AdminUsers[✅ User Management]
        AdminBranch[✅ Branch Management]
        AdminBulk[✅ Bulk Operations]
        AdminNoQuery[❌ No Query Access]
    end
    
    Auth --> RoleValidation
    RoleValidation --> APIProtection
    
    APIProtection -->|operations role| OpCreate
    APIProtection -->|sales role| SalesView
    APIProtection -->|credit role| CreditView
    APIProtection -->|approval role| ApprovalReview
    APIProtection -->|admin role| AdminUsers
    
    OpCreate -.->|403 Forbidden| SalesNoCreate
    OpCreate -.->|403 Forbidden| CreditNoCreate
    OpCreate -.->|403 Forbidden| ApprovalNoCreate
    OpCreate -.->|403 Forbidden| AdminNoQuery
```

## 📊 Data Flow Architecture

```mermaid
flowchart TD
    subgraph "Frontend Layer"
        OpUI[Operations Dashboard]
        SalesUI[Sales Dashboard]
        CreditUI[Credit Dashboard]
        ApprovalUI[Approval Dashboard]
        AdminUI[Admin Dashboard]
    end
    
    subgraph "API Layer"
        QueriesAPI[Queries API<br/>🔒 POST: Operations Only]
        QueryActionsAPI[Query Actions API<br/>💬 Messages & Workflow]
        ApprovalsAPI[Approvals API<br/>✅ Decision Workflow]
        AuthAPI[Authentication API<br/>🔐 Role Validation]
        UsersAPI[Users API<br/>👥 User Management]
    end
    
    subgraph "Business Logic"
        QueryModel[Query Model]
        UserModel[User Model]
        ChatService[Chat Storage Service]
        ApprovalService[Approval Service]
        RealTimeService[Real-time Updates]
    end
    
    subgraph "Data Layer"
        MongoDB[(MongoDB Database)]
        ChatArchive[(Chat Archives)]
        QueryEvents[(Query Events)]
        UserSessions[(User Sessions)]
    end
    
    %% Frontend to API connections
    OpUI -->|CREATE queries| QueriesAPI
    OpUI -->|messages & actions| QueryActionsAPI
    SalesUI -->|view & respond| QueriesAPI
    SalesUI -->|messages| QueryActionsAPI
    CreditUI -->|view & respond| QueriesAPI
    CreditUI -->|messages| QueryActionsAPI
    ApprovalUI -->|decisions| ApprovalsAPI
    AdminUI -->|user management| UsersAPI
    
    %% API to Business Logic
    QueriesAPI --> QueryModel
    QueryActionsAPI --> ChatService
    ApprovalsAPI --> ApprovalService
    AuthAPI --> UserModel
    
    %% Business Logic to Data
    QueryModel --> MongoDB
    ChatService --> ChatArchive
    ApprovalService --> QueryEvents
    UserModel --> UserSessions
    
    %% Real-time updates
    RealTimeService --> OpUI
    RealTimeService --> SalesUI
    RealTimeService --> CreditUI
    RealTimeService --> ApprovalUI
    
    QueryModel --> RealTimeService
    ChatService --> RealTimeService
    ApprovalService --> RealTimeService
```

## 🔄 Query Lifecycle States

```mermaid
stateDiagram-v2
    [*] --> Created
    
    Created --> Pending : Operations creates query
    Pending --> InProgress : Team starts working
    
    InProgress --> DirectResolution : Team provides direct answer
    InProgress --> RevertToPending : Team reverts with feedback
    InProgress --> ApprovalRequested : Team requests approval
    
    ApprovalRequested --> WaitingApproval : Sent to approval team
    
    WaitingApproval --> Approved : Approval team approves
    WaitingApproval --> Deferred : Approval team defers
    WaitingApproval --> OTC : Approval team marks as OTC
    WaitingApproval --> Rejected : Approval team rejects
    
    Rejected --> Pending : Back to operations
    RevertToPending --> Pending : Back to operations
    
    DirectResolution --> Resolved : Query completed
    Approved --> Resolved : Query completed
    Deferred --> Resolved : Query completed
    OTC --> Resolved : Query completed
    
    Resolved --> ChatArchived : Chat history archived
    ChatArchived --> [*] : Process complete
    
    note right of Created
        Only Operations team
        can create queries
    end note
    
    note right of ApprovalRequested
        BIZLN approval request
        generated with unique ID
    end note
    
    note right of ChatArchived
        Complete chat history
        stored for compliance
    end note
```

## 🚀 Real-time Communication Flow

```mermaid
sequenceDiagram
    participant Ops as Operations Team
    participant API as Query Actions API
    participant DB as MongoDB
    participant RT as Real-time Service
    participant Sales as Sales Team
    participant Credit as Credit Team
    participant Approval as Approval Team
    
    Note over Ops,Approval: Query Creation & Distribution
    
    Ops->>API: Create Query (POST /api/queries)
    API->>DB: Store Query
    API->>RT: Broadcast "query created"
    RT->>Sales: Notify if assigned to Sales
    RT->>Credit: Notify if assigned to Credit
    RT->>Approval: Log for potential escalation
    
    Note over Ops,Approval: Team Response & Communication
    
    Sales->>API: Send Message (POST /api/query-actions)
    API->>DB: Store Message
    API->>RT: Broadcast "new message"
    RT->>Ops: Notify Operations
    RT->>Credit: Notify if both teams assigned
    RT->>Approval: Notify if escalated
    
    Note over Ops,Approval: Approval Workflow
    
    Sales->>API: Request Approval (POST /api/query-actions)
    API->>API: Create BIZLN Approval Request
    API->>DB: Update Query Status to "Waiting"
    API->>RT: Broadcast "pending approval"
    RT->>Approval: Notify Approval Team
    RT->>Ops: Update Operations Dashboard
    
    Approval->>API: Make Decision (POST /api/approvals)
    API->>DB: Update Query & Archive Chat
    API->>RT: Broadcast "query resolved"
    RT->>Ops: Notify Operations
    RT->>Sales: Notify Sales
    RT->>Credit: Notify Credit
    
    Note over Ops,Approval: Chat Archiving
    
    API->>DB: Archive Complete Chat History
    DB-->>API: Archival Complete
    API->>RT: Broadcast "chat archived"
    RT->>Ops: Show in Archive Section
```

## 🔐 API Security Implementation

```mermaid
flowchart LR
    subgraph "Request Flow"
        Client[Client Request]
        Headers[Headers Check]
        RoleAuth[Role Authentication]
        EndpointAccess[Endpoint Access Control]
    end
    
    subgraph "Security Validations"
        UserRole[x-user-role Header]
        UserID[x-user-id Header]
        AuthToken[Authorization Token]
    end
    
    subgraph "Protected Endpoints"
        QueryCreate[POST /api/queries<br/>🔒 Operations Only]
        QueryActions[POST /api/query-actions<br/>💬 All Teams]
        Approvals[POST /api/approvals<br/>✅ Approval Team]
        UserMgmt[POST /api/users<br/>⚙️ Admin Only]
    end
    
    subgraph "Response Types"
        Success[200 Success]
        Forbidden[403 Forbidden]
        Unauthorized[401 Unauthorized]
        BadRequest[400 Bad Request]
    end
    
    Client --> Headers
    Headers --> RoleAuth
    RoleAuth --> EndpointAccess
    
    Headers --> UserRole
    Headers --> UserID
    Headers --> AuthToken
    
    EndpointAccess -->|operations role| QueryCreate
    EndpointAccess -->|any authenticated| QueryActions
    EndpointAccess -->|approval role| Approvals
    EndpointAccess -->|admin role| UserMgmt
    
    QueryCreate -->|valid| Success
    QueryCreate -->|invalid role| Forbidden
    QueryActions -->|valid| Success
    Approvals -->|valid| Success
    UserMgmt -->|valid| Success
    
    RoleAuth -->|invalid| Unauthorized
    Headers -->|missing| BadRequest
```

## 📋 Key Features Summary

### 🔒 Operations Team (Query Creation Hub)
- ✅ **Exclusive Query Creation**: Only team that can create new queries
- ✅ **Application Search**: Search sanctioned applications for query context
- ✅ **Team Assignment**: Assign queries to Sales, Credit, or Both teams
- ✅ **Approval Workflow**: Manage BIZLN approval requests
- ✅ **Chat Archives**: Access complete chat history for compliance

### 👥 Sales & Credit Teams (Response & Resolution)
- ✅ **View Assigned Queries**: See queries assigned to their team
- ✅ **Real-time Messaging**: Chat with other teams and operations
- ✅ **Direct Resolution**: Resolve queries directly or request approval
- ✅ **Revert Functionality**: Send queries back to operations with feedback
- ❌ **No Query Creation**: Cannot create new queries (security restriction)

### ✅ Approval Team (Decision Making)
- ✅ **Review BIZLN Requests**: Handle approval requests with unique IDs
- ✅ **Multi-option Decisions**: Approve, Reject, Defer, or mark as OTC
- ✅ **Approval History**: Complete audit trail of all decisions
- ✅ **Urgent Queue**: Prioritize urgent approval requests
- ❌ **No Direct Query Access**: Works through approval workflow only

### ⚙️ Admin Team (System Management)
- ✅ **User Management**: Create and manage user accounts and roles
- ✅ **Branch Management**: Configure branches and assignments  
- ✅ **Bulk Operations**: Handle bulk data uploads and management
- ✅ **System Configuration**: Manage system-wide settings
- ❌ **No Query Operations**: Focused on system administration only

### 🔄 System-wide Features
- 🚀 **Real-time Updates**: Live synchronization across all dashboards
- 💾 **Chat Archiving**: Complete chat history preservation for compliance
- 📊 **Analytics & Reporting**: Comprehensive metrics and performance tracking
- 🔒 **Role-based Security**: Strict access control and permission management
- 📱 **Responsive Design**: Works across desktop and mobile devices
- ⚡ **High Performance**: Optimized for scale with MongoDB and Next.js