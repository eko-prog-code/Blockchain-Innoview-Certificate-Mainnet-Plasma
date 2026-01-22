export const ABI = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "inputs": [],
        "name": "academyName",
        "outputs": [
            {
                "internalType": "string",
                "name": "",
                "type": "string"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "certificateType",
        "outputs": [
            {
                "internalType": "string",
                "name": "",
                "type": "string"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_id",
                "type": "uint256"
            }
        ],
        "name": "getCertificateById",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "certificateId",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "recipientName",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "certificateIdString",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "title",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "description",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "issuedFrom",
                "type": "string"
            },
            {
                "internalType": "uint256",
                "name": "issuedAt",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_certificateIdString",
                "type": "string"
            }
        ],
        "name": "getCertificateByStringId",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "certificateId",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "recipientName",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "certificateIdString",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "title",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "description",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "issuedFrom",
                "type": "string"
            },
            {
                "internalType": "uint256",
                "name": "issuedAt",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getAllCertificates",
        "outputs": [
            {
                "components": [
                    {
                        "internalType": "uint256",
                        "name": "certificateId",
                        "type": "uint256"
                    },
                    {
                        "internalType": "string",
                        "name": "recipientName",
                        "type": "string"
                    },
                    {
                        "internalType": "string",
                        "name": "certificateIdString",
                        "type": "string"
                    },
                    {
                        "internalType": "string",
                        "name": "title",
                        "type": "string"
                    },
                    {
                        "internalType": "string",
                        "name": "description",
                        "type": "string"
                    },
                    {
                        "internalType": "string",
                        "name": "issuedFrom",
                        "type": "string"
                    },
                    {
                        "internalType": "uint256",
                        "name": "issuedAt",
                        "type": "uint256"
                    }
                ],
                "internalType": "struct InnoviewCertificate.Certificate[]",
                "name": "",
                "type": "tuple[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_certificateIdString",
                "type": "string"
            }
        ],
        "name": "isCertificateIdExists",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_recipientName",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_certificateIdString",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_title",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_description",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_issuedFrom",
                "type": "string"
            }
        ],
        "name": "issueCertificate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "owner",
        "outputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "ownerAddress",
        "outputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "totalIssued",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "certificateId",
                "type": "uint256"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "recipientName",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "certificateIdString",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "title",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "issuedAt",
                "type": "uint256"
            }
        ],
        "name": "CertificateIssued",
        "type": "event"
    }
];