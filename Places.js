import { StyleSheet, View, FlatList, Text } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useState, useEffect } from 'react';
import * as SQLite from 'expo-sqlite';

//Lähteet: kurssimateriaali

const db = SQLite.openDatabaseSync('addressdb');

export default function Places({ navigation }) {
    const [address, setAddress] = useState("");
    const [addresses, setAddresses] = useState([]);

    const initialize = async () => {
        try {
            await db.execAsync(`
        CREATE TABLE IF NOT EXISTS addresses (id INTEGER PRIMARY KEY NOT NULL, address TEXT);
        `);
        } catch (error) {
            console.error("Could not open database", error);
        }
    }

    useEffect(() => { initialize() }, []);

    const saveItem = async () => {
        try {
            await db.runAsync("INSERT INTO addresses (address) VALUES (?)", address);
        } catch (error) {
            console.error("Could not add item", error);
        }
        await updateList();
        setAddress("");
    }

    const updateList = async () => {
        try {
            const list = await db.getAllAsync("SELECT * from addresses")
            console.log(list);
            setAddresses(list)

        } catch (error) {
            console.error("Could not get items", error)
        }
    }

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.textInput}
                label='Type in address'
                onChangeText={address => setAddress(address)}
                value={address}
            />
            <Button mode='contained' icon='content-save' onPress={saveItem}>
                Save
            </Button>
            <FlatList
                style={styles.list}
                data={addresses}
                ListHeaderComponent={<Text style={{ marginBottom: 5, fontWeight: "bold" }}>Shopping list</Text>}
                renderItem={({ item }) =>
                    <View style={styles.flex}>
                        <Text>{item.address}</Text>
                        <Text style={{ color: 'blue', marginLeft: 7 }} onPress={() => navigation.navigate('Map', {address: item.address})}>show on map</Text>
                    </View>
                }
                keyExtractor={item => item.id}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 10,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    textInput: {
        width: '80%',
        marginTop: 20,
        marginBottom: 10,
    },
    list: {
        marginTop: 20,
    },
    flex: {
        flexDirection: "row",
    },
});